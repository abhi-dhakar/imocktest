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
  return session?.user || null;
}

export async function getCurrentUserWithExam() {
  const user = await getCurrentUser();
  if (!user) return null;

  const dbUser = await db.user.findUnique({
    where: { id: user.id },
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
