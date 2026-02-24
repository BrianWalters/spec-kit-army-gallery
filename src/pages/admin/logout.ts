import type { APIRoute } from "astro";
import { createDatabase } from "../../db/connection.js";
import { SessionRepository } from "../../repositories/SessionRepository.js";

export const POST: APIRoute = async (context) => {
  const sessionToken = context.cookies.get("session_token")?.value;

  if (sessionToken) {
    const db = createDatabase();
    const sessionRepo = new SessionRepository(db);
    sessionRepo.deleteByToken(sessionToken);
  }

  context.cookies.delete("session_token", { path: "/admin" });

  return context.redirect("/admin/login");
};
