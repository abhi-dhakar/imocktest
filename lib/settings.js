import { db } from "./db";

// Default settings
export const DEFAULT_SETTINGS = {
  // General
  siteName: "iMockTest",
  siteTagline: "Fail here. Top there. Celebrate everywhere.",
  siteDescription:
    "India's most advanced mock test platform with AI analytics.",
  supportEmail: "support@imocktest.com",
  contactEmail: "contact@imocktest.com",

  // Features
  maintenanceMode: false,
  maintenanceMessage: "We're doing some maintenance. Back soon!",
  allowSignups: true,
  requireEmailVerification: true,
  allowGoogleLogin: true,

  // Test Configuration
  defaultTestDuration: 60,
  defaultPositiveMarks: 4,
  defaultNegativeMarks: 1,
  freeTestsPerMonth: 5,

  // Payment
  razorpayEnabled: false,
  razorpayKeyId: "",
  razorpayKeySecret: "",
  monthlyPlanPrice: 299,
  annualPlanPrice: 1999,

  // Email
  emailFromName: "iMockTest",
  emailFromAddress: "onboarding@resend.dev",
  sendWelcomeEmail: true,
  sendTestReminderEmail: true,
};

export async function getSettings() {
  try {
    const dbSettings = await db.setting.findMany();
    const settings = { ...DEFAULT_SETTINGS };
    dbSettings.forEach((s) => {
      settings[s.key] = s.value;
    });
    return settings;
  } catch (err) {
    // If DB is unreachable during build, fall back to defaults to avoid build failures.
    // eslint-disable-next-line no-console
    console.error(
      "getSettings: failed to load from DB (unreachable)",
      err?.message || err,
    );
    return { ...DEFAULT_SETTINGS };
  }
}

export async function getSetting(key) {
  try {
    const setting = await db.setting.findUnique({ where: { key } });
    return setting?.value ?? DEFAULT_SETTINGS[key];
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(
      "getSetting: failed to load from DB (unreachable)",
      err?.message || err,
    );
    return DEFAULT_SETTINGS[key];
  }
}

export async function updateSetting(key, value, category = "general") {
  return await db.setting.upsert({
    where: { key },
    update: { value, category },
    create: { key, value, category },
  });
}

export async function updateSettings(updates, category = "general") {
  const promises = Object.entries(updates).map(([key, value]) =>
    updateSetting(key, value, category),
  );
  return await Promise.all(promises);
}
