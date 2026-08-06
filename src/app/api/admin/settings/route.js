import { NextResponse } from "next/server";
import { updateSettings, getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/session";

const CATEGORY_KEYS = {
  general: [
    "siteName",
    "siteTagline",
    "siteDescription",
    "supportEmail",
    "contactEmail",
  ],
  features: [
    "maintenanceMode",
    "maintenanceMessage",
    "allowSignups",
    "requireEmailVerification",
    "allowGoogleLogin",
  ],
  test: [
    "defaultTestDuration",
    "defaultPositiveMarks",
    "defaultNegativeMarks",
    "freeTestsPerMonth",
  ],
  payment: [
    "razorpayEnabled",
    "razorpayKeyId",
    "razorpayKeySecret",
    "monthlyPlanPrice",
    "annualPlanPrice",
  ],
  email: [
    "emailFromName",
    "emailFromAddress",
    "sendWelcomeEmail",
    "sendTestReminderEmail",
  ],
};

export async function GET() {
  try {
    await requireAdmin();
    const settings = await getSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const { settings, category } = await request.json();

    if (!settings || !category) {
      return NextResponse.json(
        { error: "Settings and category required" },
        { status: 400 },
      );
    }

    const allowedKeys = CATEGORY_KEYS[category];
    if (!allowedKeys) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    // Only update keys belonging to this category
    const updates = {};
    allowedKeys.forEach((key) => {
      if (settings[key] !== undefined) {
        updates[key] = settings[key];
      }
    });

    await updateSettings(updates, category);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error.message || "Failed" },
      { status: 500 },
    );
  }
}
