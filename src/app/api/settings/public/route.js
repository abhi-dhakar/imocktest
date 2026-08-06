import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

// Only expose safe, public settings
const PUBLIC_KEYS = [
  "siteName",
  "siteTagline",
  "siteDescription",
  "supportEmail",
  "contactEmail",
  "maintenanceMode",
  "maintenanceMessage",
  "allowSignups",
  "requireEmailVerification",
  "allowGoogleLogin",
  "monthlyPlanPrice",
  "annualPlanPrice",
  "freeTestsPerMonth",
  "razorpayEnabled",
];

export async function GET() {
  try {
    const allSettings = await getSettings();
    const publicSettings = {};
    PUBLIC_KEYS.forEach((key) => {
      publicSettings[key] = allSettings[key];
    });
    return NextResponse.json({ settings: publicSettings });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
