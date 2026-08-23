import { createHash, createHmac, randomUUID } from "node:crypto";
import argon2 from "argon2";

import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import type { AppEnv } from "../../config/env.validation.js";
import { AuditActorType, type Prisma } from "../../generated/prisma/client.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { IRequestClientInfo } from "../../types/request-client-info.types.js";
import { AuthTokenService } from "./auth-token.service.js";
import type { AuthUserResponseDto } from "./dto/auth-user-response.dto.js";
import type { ChangePasswordRequestDto } from "./dto/request/change-password-request.dto.js";
import type { KdfParamsRequestDto } from "./dto/request/kdf-params-request.dto.js";
import type { LoginRequestDto } from "./dto/request/login-request.dto.js";
import type { RegisterRequestDto } from "./dto/request/register-request.dto.js";
import type { AuthSessionResponseDto } from "./dto/response/auth-session-response.dto.js";
import type {
  KdfParamsResponseDto,
  KeyMaterialResponseDto,
} from "./dto/response/key-material-response.dto.js";

const passwordHashOptions: argon2.HashOptions = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
  hashLength: 32,
} as const;

const keyMaterialSelect = {
  kdfAlgorithm: true,
  kdfIterations: true,
  kdfSalt: true,
  wrappedVaultKey: true,
  wrapIv: true,
  wrapAuthTag: true,
} as const;

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly authTokenService: AuthTokenService,
    private readonly configService: ConfigService<AppEnv, true>
  ) {}

  async register(dto: RegisterRequestDto, context: IRequestClientInfo) {
    const existingUser = await this.prismaService.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException("An account with that email already exists");
    }

    // Zero-knowledge: dto.authVerifier is a client-derived HKDF output, never the
    // raw master password. It is hashed again server-side for defense in depth.
    const passwordHash = await argon2.hash(dto.authVerifier, passwordHashOptions);

    return this.prismaService.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash,
          kdfAlgorithm: dto.kdfAlgorithm,
          kdfIterations: dto.kdfIterations,
          kdfSalt: dto.kdfSalt,
          wrappedVaultKey: dto.wrappedVaultKey,
          wrapIv: dto.wrapIv,
          wrapAuthTag: dto.wrapAuthTag,
        },
        select: { id: true, name: true, email: true, emailVerified: true },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: user.id,
          actorUserType: AuditActorType.USER,
          type: "auth.user_registered",
          ipAddress: context.ip,
          userAgent: context.userAgent,
          metadata: { email: dto.email },
        },
      });

      return user;
    });
  }

  async login(dto: LoginRequestDto, context: IRequestClientInfo): Promise<AuthSessionResponseDto> {
    const user = await this.prismaService.user.findUnique({
      where: { email: dto.email },
      omit: { passwordHash: false },
    });

    if (!user || user.deletedAt) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const passwordMatches = await argon2.verify(user.passwordHash, dto.authVerifier);

    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid email or password");
    }

    return this.prismaService.$transaction(async (tx) => {
      const authUser = await tx.user.findUniqueOrThrow({
        where: { id: user.id },
        select: { id: true, name: true, email: true, emailVerified: true },
      });

      const keyMaterial: KeyMaterialResponseDto = {
        kdfAlgorithm: user.kdfAlgorithm,
        kdfIterations: user.kdfIterations,
        kdfSalt: user.kdfSalt,
        wrappedVaultKey: user.wrappedVaultKey,
        wrapIv: user.wrapIv,
        wrapAuthTag: user.wrapAuthTag,
      };

      return this.createSessionResponse(
        tx,
        authUser,
        context,
        "auth.user_logged_in",
        {
          email: dto.email,
        },
        keyMaterial
      );
    });
  }

  /**
   * Pre-login endpoint: returns the KDF parameters a client needs to derive its
   * keys before authenticating. Unknown emails receive a deterministic fake salt
   * (HMAC of the email with a server-side pepper) so responses are
   * indistinguishable and accounts cannot be enumerated.
   */
  async getKdfParams(dto: KdfParamsRequestDto): Promise<KdfParamsResponseDto> {
    const user = await this.prismaService.user.findFirst({
      where: { email: dto.email, deletedAt: null },
      select: { kdfAlgorithm: true, kdfIterations: true, kdfSalt: true },
    });

    if (!user) {
      const pepper = this.configService.get("AUTH_KDF_PARAMS_PEPPER");
      const fakeSalt = createHmac("sha256", pepper)
        .update(dto.email)
        .digest()
        .subarray(0, 16)
        .toString("base64url");

      return {
        kdfAlgorithm: "PBKDF2-SHA256",
        kdfIterations: 600000,
        kdfSalt: fakeSalt,
      };
    }

    return user;
  }

  /** Key material for the authenticated user — powers the local unlock flow. */
  async getKeyMaterial(userId: string): Promise<KeyMaterialResponseDto> {
    const keyMaterial = await this.prismaService.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: keyMaterialSelect,
    });

    if (!keyMaterial) {
      throw new UnauthorizedException("User session is no longer valid");
    }

    return keyMaterial;
  }

  async changePassword(
    userId: string,
    dto: ChangePasswordRequestDto,
    context: IRequestClientInfo
  ): Promise<void> {
    const user = await this.prismaService.user.findFirst({
      where: { id: userId, deletedAt: null },
      omit: { passwordHash: false },
    });

    if (!user) {
      throw new UnauthorizedException("User session is no longer valid");
    }

    const verifierMatches = await argon2.verify(user.passwordHash, dto.currentAuthVerifier);

    if (!verifierMatches) {
      throw new UnauthorizedException("Current password is incorrect");
    }

    const passwordHash = await argon2.hash(dto.newAuthVerifier, passwordHashOptions);

    await this.prismaService.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          kdfAlgorithm: dto.kdfAlgorithm,
          kdfIterations: dto.kdfIterations,
          kdfSalt: dto.kdfSalt,
          wrappedVaultKey: dto.wrappedVaultKey,
          wrapIv: dto.wrapIv,
          wrapAuthTag: dto.wrapAuthTag,
        },
      });

      // Invalidate every session — the client must re-authenticate everywhere.
      await tx.session.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: user.id,
          actorUserType: AuditActorType.USER,
          type: "auth.password_changed",
          ipAddress: context.ip,
          userAgent: context.userAgent,
        },
      });
    });
  }

  async refresh(
    refreshToken: string,
    context: IRequestClientInfo
  ): Promise<AuthSessionResponseDto> {
    const tokenPayload = await this.authTokenService.verifyRefreshToken(refreshToken);

    return this.prismaService.$transaction(async (tx) => {
      const session = await tx.session.findUnique({
        where: { id: tokenPayload.sid },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              emailVerified: true,
              ...keyMaterialSelect,
            },
          },
        },
      });

      if (!session || session.revokedAt || session.userId !== tokenPayload.sub) {
        throw new UnauthorizedException("Refresh token revoked or expired");
      }

      if (session.refreshTokenHash !== this.hashToken(refreshToken)) {
        throw new UnauthorizedException("Refresh token revoked or expired");
      }

      const sessionTokens = await this.issueSessionTokens(session.user, session.id);

      await tx.session.update({
        where: { id: session.id },
        data: {
          refreshTokenHash: sessionTokens.refreshTokenHash,
          currentRefreshJti: sessionTokens.refreshTokenJti,
          expiresAt: sessionTokens.refreshTokenExpiresAt,
          userAgent: context.userAgent ?? session.userAgent,
          ipAddress: context.ip ?? session.ipAddress,
        },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: session.userId,
          actorUserType: AuditActorType.USER,
          type: "auth.token_refreshed",
          sessionId: session.id,
          ipAddress: context.ip,
          userAgent: context.userAgent,
        },
      });

      const {
        kdfAlgorithm,
        kdfIterations,
        kdfSalt,
        wrappedVaultKey,
        wrapIv,
        wrapAuthTag,
        ...authUser
      } = session.user;

      return {
        user: authUser,
        accessToken: sessionTokens.accessToken,
        refreshToken: sessionTokens.refreshToken,
        keyMaterial: { kdfAlgorithm, kdfIterations, kdfSalt, wrappedVaultKey, wrapIv, wrapAuthTag },
      };
    });
  }

  async logout(refreshToken: string, context: IRequestClientInfo): Promise<void> {
    if (!refreshToken) {
      throw new UnauthorizedException("Missing refresh token");
    }

    const tokenPayload = await this.authTokenService.verifyRefreshToken(refreshToken);

    await this.prismaService.$transaction(async (tx) => {
      const session = await tx.session.findUnique({
        where: { id: tokenPayload.sid },
      });

      if (!session || session.revokedAt || session.userId !== tokenPayload.sub) {
        throw new UnauthorizedException("Refresh token revoked or expired");
      }

      if (session.refreshTokenHash !== this.hashToken(refreshToken)) {
        throw new UnauthorizedException("Refresh token revoked or expired");
      }

      await tx.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() },
      });

      await tx.auditEvent.create({
        data: {
          actorUserId: session.userId,
          actorUserType: AuditActorType.USER,
          type: "auth.user_logged_out",
          sessionId: session.id,
          ipAddress: context.ip,
          userAgent: context.userAgent,
        },
      });
    });
  }

  async me(userId: string): Promise<AuthUserResponseDto> {
    const user = await this.prismaService.user.findFirst({
      where: {
        id: userId,
        deletedAt: null,
      },
      select: { id: true, name: true, email: true, emailVerified: true },
    });

    if (!user) {
      throw new UnauthorizedException("User session is no longer valid");
    }

    return user;
  }

  private async createSessionResponse(
    tx: Prisma.TransactionClient,
    user: AuthUserResponseDto,
    context: IRequestClientInfo,
    auditType: string,
    auditPayload: Record<string, unknown>,
    keyMaterial: KeyMaterialResponseDto
  ): Promise<AuthSessionResponseDto> {
    const sessionId = randomUUID();
    const sessionTokens = await this.issueSessionTokens(user, sessionId);

    await tx.session.create({
      data: {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: sessionTokens.refreshTokenHash,
        currentRefreshJti: sessionTokens.refreshTokenJti,
        expiresAt: sessionTokens.refreshTokenExpiresAt,
        userAgent: context.userAgent,
        ipAddress: context.ip,
      },
    });

    await tx.auditEvent.create({
      data: {
        actorUserId: user.id,
        actorUserType: AuditActorType.USER,
        type: auditType,
        sessionId,
        ipAddress: context.ip,
        userAgent: context.userAgent,
        metadata: auditPayload as Prisma.InputJsonValue,
      },
    });

    return {
      user,
      accessToken: sessionTokens.accessToken,
      refreshToken: sessionTokens.refreshToken,
      keyMaterial,
    };
  }

  private async issueSessionTokens(
    user: Pick<AuthUserResponseDto, "id" | "email">,
    sessionId: string
  ) {
    const refreshTokenJti = randomUUID();
    const [accessToken, refreshToken] = await Promise.all([
      this.authTokenService.generateAccessToken({
        sub: user.id,
        sid: sessionId,
        email: user.email,
      }),
      this.authTokenService.generateRefreshToken({
        sub: user.id,
        sid: sessionId,
        jti: refreshTokenJti,
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      refreshTokenHash: this.hashToken(refreshToken),
      refreshTokenExpiresAt: this.authTokenService.getRefreshTokenExpiresAt(),
      refreshTokenJti,
    };
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
