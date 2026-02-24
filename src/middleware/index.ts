import { defineMiddleware } from "astro:middleware";
import { createDatabase } from "../db/connection.js";
import { SessionRepository } from "../repositories/SessionRepository.js";

export const onRequest = defineMiddleware(async (context, next) => {
  const url = new URL(context.request.url);

  if (!url.pathname.startsWith("/admin")) {
    return next();
  }

  if (url.pathname === "/admin/login") {
    return next();
  }

  const sessionToken = context.cookies.get("session_token")?.value;

  if (!sessionToken) {
    return context.redirect("/admin/login");
  }

  const db = createDatabase();
  const sessionRepo = new SessionRepository(db);
  const session = sessionRepo.findValidByToken(sessionToken);

  if (!session) {
    context.cookies.delete("session_token", { path: "/admin" });
    return context.redirect("/admin/login");
  }

  context.locals.admin = {
    id: session.admin.id,
    username: session.admin.username,
  };

  return next();
});
