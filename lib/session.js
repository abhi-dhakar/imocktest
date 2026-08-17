import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

// ── Lazy premium expiry ──────────────────────────────────────────────────
// If premiumUntil has passed but isPremium is still true, flip it to false.
// Returns the (possibly updated) user object.
async function reconcilePremium(user) {
  if (!user) return user;

  const now = new Date();
  const expired =
    user.isPremium && user.premiumUntil && new Date(user.premiumUntil) <= now;

  if (expired) {
    const updated = await db.user.update({
      where: { id: user.id },
      data: { isPremium: false },
      // Note: we keep premiumUntil for history — it shows "Expired on X"
    });
    return updated;
  }

  return user;
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session?.user) return null;

  const dbUser = await db.user.findUnique({
    where: { id: session.user.id },
  });

  return reconcilePremium(dbUser);
}

export async function getCurrentUserWithExam() {
  const session = await getSession();
  if (!session?.user) return null;

  const dbUser = await db.user.findUnique({
    where: { id: session.user.id },
    include: { targetExam: true },
  });

  return reconcilePremium(dbUser);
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

// ── Premium helpers ──────────────────────────────────────────────────────

/** Is the user's premium currently active? */
export function hasActivePremium(user) {
  if (!user) return false;
  if (!user.isPremium) return false;
  if (!user.premiumUntil) return false;
  return new Date(user.premiumUntil) > new Date();
}

/**
 * Require active premium. Throws if not premium.
 * Admins bypass premium checks.
 */
export async function requirePremium() {
  const user = await requireUser();
  if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") return user;
  if (!hasActivePremium(user)) {
    throw new Error("Premium required");
  }
  return user;
}
