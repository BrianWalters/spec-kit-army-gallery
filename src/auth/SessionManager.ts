import { randomUUID } from "node:crypto";
import type {
  ISessionRepository,
  SessionWithAdmin,
} from "../repositories/SessionRepository.js";

export class SessionManager {
  constructor(private sessionRepository: ISessionRepository) {}

  createSession(adminUserId: number): string {
    this.sessionRepository.deleteByAdminUserId(adminUserId);
    const token = randomUUID();
    this.sessionRepository.insert({ token, adminUserId });
    return token;
  }

  validateSession(token: string): SessionWithAdmin | null {
    return this.sessionRepository.findValidByToken(token);
  }

  terminateSession(token: string): void {
    this.sessionRepository.deleteByToken(token);
  }
}
