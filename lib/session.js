import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.user) return null;

  // Always fetch fresh user data from DB (not cached session)
  const dbUser = await db.user.findUnique({
    where: { id: session.user.id },
  });

  return dbUser;
}

export async function getCurrentUserWithExam() {
  const session = await getSession();
  if (!session?.user) return null;

  const dbUser = await db.user.findUnique({
    where: { id: session.user.id },
    include: { targetExam: true },
  });

  return dbUser;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function isAdmin(user) {
  if (!user) return false;
  return user.role === "ADMIN" || user.role === "SUPER_ADMIN";
}

export async function isSuperAdmin(user) {
  if (!user) return false;
  return user.role === "SUPER_ADMIN";
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
    throw new Error("Forbidden");
  }
  return user;
}
