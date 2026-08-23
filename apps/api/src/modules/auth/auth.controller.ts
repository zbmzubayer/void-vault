import type { Request, Response } from "express";

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";

import { RequestClientInfo } from "../../common/decorators/request-client-info.decorator.js";
import type { AppEnv } from "../../config/env.validation.js";
import type { IRequestClientInfo } from "../../types/request-client-info.types.js";
import { AuthService } from "./auth.service.js";
import { AuthTokenService } from "./auth-token.service.js";
import { CurrentUser } from "./decorators/current-user.decorator.js";
import { Public } from "./decorators/public.decorator.js";
import { AuthUserResponseDto } from "./dto/auth-user-response.dto.js";
import { ChangePasswordRequestDto } from "./dto/request/change-password-request.dto.js";
import { KdfParamsRequestDto } from "./dto/request/kdf-params-request.dto.js";
import { LoginRequestDto } from "./dto/request/login-request.dto.js";
import { RegisterRequestDto } from "./dto/request/register-request.dto.js";
import { AuthSessionResponseDto } from "./dto/response/auth-session-response.dto.js";
import {
  KdfParamsResponseDto,
  KeyMaterialResponseDto,
} from "./dto/response/key-material-response.dto.js";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authTokenService: AuthTokenService,
    private readonly configService: ConfigService<AppEnv, true>
  ) {}

  @Public()
  @Post("register")
  @Throttle({ default: { limit: 3, ttl: 600_000 } })
  @ApiCreatedResponse({ type: AuthUserResponseDto })
  @ApiConflictResponse({ description: "An account with that email already exists" })
  register(
    @Body() dto: RegisterRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ): Promise<AuthUserResponseDto> {
    return this.authService.register(dto, clientInfo);
  }

  @Public()
  @Post("login")
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  @ApiUnauthorizedResponse({ description: "Invalid email or password" })
  async login(
    @Body() dto: LoginRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo,
    @Res({ passthrough: true }) response: Response
  ): Promise<AuthSessionResponseDto> {
    const result = await this.authService.login(dto, clientInfo);
    this.authTokenService.setAuthCookies(response, result.accessToken, result.refreshToken);

    return result;
  }

  @Public()
  @Post("refresh")
  @ApiOkResponse({ type: AuthSessionResponseDto })
  @ApiUnauthorizedResponse({ description: "Missing or invalid refresh token" })
  async refresh(
    @Req() request: Request,
    @RequestClientInfo() clientInfo: IRequestClientInfo,
    @Res({ passthrough: true }) response: Response
  ): Promise<AuthSessionResponseDto> {
    const refreshToken = request.cookies[this.configService.get("AUTH_REFRESH_COOKIE_NAME")];

    if (!refreshToken) {
      throw new UnauthorizedException("Missing refresh token");
    }
    const result = await this.authService.refresh(refreshToken, clientInfo);
    this.authTokenService.setAuthCookies(response, result.accessToken, result.refreshToken);

    return result;
  }

  @Public()
  @Post("logout")
  @ApiOkResponse({ description: "Logged out successfully" })
  @ApiUnauthorizedResponse({ description: "Missing or invalid refresh token" })
  async logout(
    @Req() request: Request,
    @RequestClientInfo() clientInfo: IRequestClientInfo,
    @Res({ passthrough: true }) response: Response
  ) {
    const refreshToken = request.cookies[this.configService.get("AUTH_REFRESH_COOKIE_NAME")];

    if (!refreshToken) {
      throw new UnauthorizedException("Missing refresh token");
    }

    await this.authService.logout(refreshToken, clientInfo);
    this.authTokenService.clearAuthCookies(response);

    return { success: true };
  }

  @Public()
  @Post("kdf-params")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ type: KdfParamsResponseDto })
  getKdfParams(@Body() dto: KdfParamsRequestDto): Promise<KdfParamsResponseDto> {
    return this.authService.getKdfParams(dto);
  }

  @Get("keys")
  @ApiOkResponse({ type: KeyMaterialResponseDto })
  @ApiUnauthorizedResponse({ description: "Invalid or expired access token" })
  getKeyMaterial(@CurrentUser("id") userId: string): Promise<KeyMaterialResponseDto> {
    return this.authService.getKeyMaterial(userId);
  }

  @Post("change-password")
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ description: "Password changed; all sessions revoked" })
  @ApiUnauthorizedResponse({ description: "Current password is incorrect" })
  async changePassword(
    @CurrentUser("id") userId: string,
    @Body() dto: ChangePasswordRequestDto,
    @RequestClientInfo() clientInfo: IRequestClientInfo
  ) {
    await this.authService.changePassword(userId, dto, clientInfo);

    return { success: true };
  }

  @Get("me")
  @ApiOkResponse({ type: AuthUserResponseDto })
  @ApiUnauthorizedResponse({ description: "Invalid or expired access token" })
  async me(@CurrentUser("id") userId: string): Promise<AuthUserResponseDto> {
    return this.authService.me(userId);
  }
}
