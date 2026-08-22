import type { AuthSessionUser } from "../modules/auth/auth.types.js";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthSessionUser;
    }
  }
}
