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
  const dbSettings = await db.setting.findMany();

  const settings = { ...DEFAULT_SETTINGS };
  dbSettings.forEach((s) => {
    settings[s.key] = s.value;
  });

  return settings;
}

export async function getSetting(key) {
  const setting = await db.setting.findUnique({ where: { key } });
  return setting?.value ?? DEFAULT_SETTINGS[key];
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
