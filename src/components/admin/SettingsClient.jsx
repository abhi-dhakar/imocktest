"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const TABS = [
  { value: "general", label: "General", icon: "⚙️" },
  { value: "features", label: "Features", icon: "🎯" },
  { value: "test", label: "Test Config", icon: "📝" },
  { value: "payment", label: "Payment", icon: "💳" },
  { value: "email", label: "Email", icon: "📧" },
  { value: "profile", label: "My Profile", icon: "👤" },
  { value: "system", label: "System Info", icon: "🖥️" },
];

export default function SettingsClient({ initialSettings, user, systemStats }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
  };

  const handleSave = async (category) => {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, category }),
      });

      if (!res.ok) throw new Error("Failed to save");

      setMessage("Settings saved successfully!");
      setTimeout(() => setMessage(""), 3000);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[240px_1fr] gap-6">
      {/* Tabs Sidebar */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden h-fit lg:sticky lg:top-24">
        <nav className="p-2">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-left transition-colors cursor-pointer text-sm ${
                activeTab === tab.value
                  ? "bg-primary text-white font-semibold"
                  : "hover:bg-gray-50 dark:hover:bg-slate-800"
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* Success/Error Messages */}
        {message && (
          <div className="bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 text-green-700 dark:text-green-400 rounded-xl px-4 py-3 text-sm">
            ✓ {message}
          </div>
        )}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        )}

        {activeTab === "general" && (
          <GeneralSettings
            settings={settings}
            onChange={handleChange}
            onSave={() => handleSave("general")}
            saving={saving}
          />
        )}
        {activeTab === "features" && (
          <FeatureSettings
            settings={settings}
            onChange={handleChange}
            onSave={() => handleSave("features")}
            saving={saving}
          />
        )}
        {activeTab === "test" && (
          <TestSettings
            settings={settings}
            onChange={handleChange}
            onSave={() => handleSave("test")}
            saving={saving}
          />
        )}
        {activeTab === "payment" && (
          <PaymentSettings
            settings={settings}
            onChange={handleChange}
            onSave={() => handleSave("payment")}
            saving={saving}
          />
        )}
        {activeTab === "email" && (
          <EmailSettings
            settings={settings}
            onChange={handleChange}
            onSave={() => handleSave("email")}
            saving={saving}
          />
        )}
        {activeTab === "profile" && <ProfileSettings user={user} />}
        {activeTab === "system" && <SystemInfo stats={systemStats} />}
      </div>
    </div>
  );
}

// ==================== General Settings ====================

function GeneralSettings({ settings, onChange, onSave, saving }) {
  return (
    <Card
      title="General Settings"
      description="Basic platform information"
      onSave={onSave}
      saving={saving}
    >
      <Field label="Site Name" required>
        <input
          type="text"
          value={settings.siteName}
          onChange={(e) => onChange("siteName", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Tagline">
        <input
          type="text"
          value={settings.siteTagline}
          onChange={(e) => onChange("siteTagline", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Description">
        <textarea
          value={settings.siteDescription}
          onChange={(e) => onChange("siteDescription", e.target.value)}
          rows={3}
          className={inputClass + " resize-none"}
        />
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Support Email">
          <input
            type="email"
            value={settings.supportEmail}
            onChange={(e) => onChange("supportEmail", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="Contact Email">
          <input
            type="email"
            value={settings.contactEmail}
            onChange={(e) => onChange("contactEmail", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>
    </Card>
  );
}

// ==================== Feature Settings ====================

function FeatureSettings({ settings, onChange, onSave, saving }) {
  return (
    <Card
      title="Feature Settings"
      description="Control what features are enabled"
      onSave={onSave}
      saving={saving}
    >
      <Toggle
        label="Maintenance Mode"
        description="Take the site offline for maintenance"
        checked={settings.maintenanceMode}
        onChange={(v) => onChange("maintenanceMode", v)}
        danger
      />

      {settings.maintenanceMode && (
        <Field label="Maintenance Message">
          <textarea
            value={settings.maintenanceMessage}
            onChange={(e) => onChange("maintenanceMessage", e.target.value)}
            rows={2}
            className={inputClass + " resize-none"}
          />
        </Field>
      )}

      <Toggle
        label="Allow New Signups"
        description="Users can create new accounts"
        checked={settings.allowSignups}
        onChange={(v) => onChange("allowSignups", v)}
      />

      <Toggle
        label="Require Email Verification"
        description="Users must verify email before logging in"
        checked={settings.requireEmailVerification}
        onChange={(v) => onChange("requireEmailVerification", v)}
      />

      <Toggle
        label="Allow Google Login"
        description="Enable Google OAuth sign-in"
        checked={settings.allowGoogleLogin}
        onChange={(v) => onChange("allowGoogleLogin", v)}
      />
    </Card>
  );
}

// ==================== Test Settings ====================

function TestSettings({ settings, onChange, onSave, saving }) {
  return (
    <Card
      title="Test Configuration"
      description="Default values when creating tests"
      onSave={onSave}
      saving={saving}
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Default Duration (minutes)">
          <input
            type="number"
            value={settings.defaultTestDuration}
            onChange={(e) =>
              onChange("defaultTestDuration", parseInt(e.target.value) || 0)
            }
            className={inputClass}
          />
        </Field>

        <Field label="Free Tests Per Month">
          <input
            type="number"
            value={settings.freeTestsPerMonth}
            onChange={(e) =>
              onChange("freeTestsPerMonth", parseInt(e.target.value) || 0)
            }
            className={inputClass}
          />
          <p className="text-xs text-gray-500 mt-1">
            Free users can take this many tests per month
          </p>
        </Field>

        <Field label="Default Positive Marks">
          <input
            type="number"
            step="0.5"
            value={settings.defaultPositiveMarks}
            onChange={(e) =>
              onChange("defaultPositiveMarks", parseFloat(e.target.value) || 0)
            }
            className={inputClass}
          />
        </Field>

        <Field label="Default Negative Marks">
          <input
            type="number"
            step="0.5"
            value={settings.defaultNegativeMarks}
            onChange={(e) =>
              onChange("defaultNegativeMarks", parseFloat(e.target.value) || 0)
            }
            className={inputClass}
          />
        </Field>
      </div>
    </Card>
  );
}

// ==================== Payment Settings ====================

function PaymentSettings({ settings, onChange, onSave, saving }) {
  return (
    <Card
      title="Payment Settings"
      description="Configure Razorpay for premium subscriptions"
      onSave={onSave}
      saving={saving}
    >
      <Toggle
        label="Enable Razorpay Payments"
        description="Users can upgrade to Premium via Razorpay"
        checked={settings.razorpayEnabled}
        onChange={(v) => onChange("razorpayEnabled", v)}
      />

      <Field label="Razorpay Key ID">
        <input
          type="text"
          value={settings.razorpayKeyId}
          onChange={(e) => onChange("razorpayKeyId", e.target.value)}
          placeholder="rzp_test_..."
          className={inputClass + " font-mono text-sm"}
        />
      </Field>

      <Field label="Razorpay Key Secret">
        <input
          type="password"
          value={settings.razorpayKeySecret}
          onChange={(e) => onChange("razorpayKeySecret", e.target.value)}
          placeholder="••••••••••••••••"
          className={inputClass + " font-mono text-sm"}
        />
        <p className="text-xs text-gray-500 mt-1">
          Get your keys from{" "}
          <a
            href="https://dashboard.razorpay.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            Razorpay Dashboard
          </a>
        </p>
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Monthly Plan (₹)">
          <input
            type="number"
            value={settings.monthlyPlanPrice}
            onChange={(e) =>
              onChange("monthlyPlanPrice", parseInt(e.target.value) || 0)
            }
            className={inputClass}
          />
        </Field>

        <Field label="Annual Plan (₹)">
          <input
            type="number"
            value={settings.annualPlanPrice}
            onChange={(e) =>
              onChange("annualPlanPrice", parseInt(e.target.value) || 0)
            }
            className={inputClass}
          />
        </Field>
      </div>
    </Card>
  );
}

// ==================== Email Settings ====================

function EmailSettings({ settings, onChange, onSave, saving }) {
  return (
    <Card
      title="Email Settings"
      description="Configure email sending and notifications"
      onSave={onSave}
      saving={saving}
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="From Name">
          <input
            type="text"
            value={settings.emailFromName}
            onChange={(e) => onChange("emailFromName", e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="From Address">
          <input
            type="email"
            value={settings.emailFromAddress}
            onChange={(e) => onChange("emailFromAddress", e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="border-t border-gray-200 dark:border-slate-800 pt-4 mt-4">
        <h4 className="font-bold text-sm mb-3">Email Notifications</h4>

        <Toggle
          label="Send Welcome Email"
          description="Send welcome email when user signs up"
          checked={settings.sendWelcomeEmail}
          onChange={(v) => onChange("sendWelcomeEmail", v)}
        />

        <Toggle
          label="Test Reminder Emails"
          description="Remind users about scheduled tests"
          checked={settings.sendTestReminderEmail}
          onChange={(v) => onChange("sendTestReminderEmail", v)}
        />
      </div>
    </Card>
  );
}

// ==================== Profile Settings ====================

function ProfileSettings({ user }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [nameMsg, setNameMsg] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setSavingName(true);
    setNameMsg("");

    try {
      const { error } = await authClient.updateUser({ name });
      if (error) throw new Error(error.message);
      setNameMsg("Profile updated!");
      router.refresh();
      setTimeout(() => setNameMsg(""), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingName(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPassErr("");
    setPassMsg("");

    if (newPassword.length < 8) {
      setPassErr("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassErr("Passwords do not match");
      return;
    }

    setSavingPassword(true);

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
      });
      if (error) throw new Error(error.message);
      setPassMsg("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPassMsg(""), 3000);
    } catch (err) {
      setPassErr(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Update Profile */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="mb-4">
          <h3 className="font-bold">My Profile</h3>
          <p className="text-sm text-gray-500">Update your admin details</p>
        </div>

        <form onSubmit={handleUpdateName} className="space-y-4">
          <Field label="Name">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={user.email}
              disabled
              className={inputClass + " opacity-50 cursor-not-allowed"}
            />
            <p className="text-xs text-gray-500 mt-1">
              Email cannot be changed
            </p>
          </Field>

          <Field label="Role">
            <input
              type="text"
              value={user.role.replace("_", " ")}
              disabled
              className={
                inputClass + " opacity-50 cursor-not-allowed font-semibold"
              }
            />
          </Field>

          {nameMsg && (
            <div className="text-sm text-green-600 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-lg px-4 py-2.5">
              ✓ {nameMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={savingName}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl disabled:opacity-50 cursor-pointer"
          >
            {savingName ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="mb-4">
          <h3 className="font-bold">Change Password</h3>
          <p className="text-sm text-gray-500">Update your login password</p>
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <Field label="Current Password">
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="New Password">
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className={inputClass}
            />
          </Field>

          <Field label="Confirm New Password">
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
            />
          </Field>

          {passErr && (
            <div className="text-sm text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2.5">
              {passErr}
            </div>
          )}
          {passMsg && (
            <div className="text-sm text-green-600 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 rounded-lg px-4 py-2.5">
              ✓ {passMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={savingPassword}
            className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl disabled:opacity-50 cursor-pointer"
          >
            {savingPassword ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==================== System Info ====================

function SystemInfo({ stats }) {
  const items = [
    { label: "Total Users", value: stats.users, icon: "👥" },
    { label: "Total Exams", value: stats.exams, icon: "📚" },
    { label: "Total Questions", value: stats.questions, icon: "❓" },
    { label: "Total Tests", value: stats.tests, icon: "📝" },
    { label: "Total Attempts", value: stats.attempts, icon: "🎯" },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="font-bold mb-4">Database Statistics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((item) => (
            <div
              key={item.label}
              className="p-4 rounded-xl bg-gray-50 dark:bg-slate-800/50"
            >
              <div className="text-2xl mb-1">{item.icon}</div>
              <div className="text-2xl font-extrabold">
                {item.value.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="font-bold mb-4">Platform Information</h3>
        <dl className="space-y-3 text-sm">
          <InfoRow label="Platform" value="iMockTest" />
          <InfoRow label="Version" value="1.0.0" />
          <InfoRow
            label="Environment"
            value={process.env.NODE_ENV || "development"}
          />
          <InfoRow label="Node Version" value="18+" />
          <InfoRow label="Database" value="PostgreSQL" />
          <InfoRow label="Framework" value="Next.js 16" />
          <InfoRow label="Auth" value="Better Auth" />
          <InfoRow label="Storage" value="Cloudflare R2 (coming)" />
          <InfoRow label="Email" value="Resend" />
        </dl>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <span className="text-xl">⚠️</span>
          <div className="text-sm">
            <div className="font-semibold text-yellow-800 dark:text-yellow-400">
              Danger Zone
            </div>
            <div className="text-yellow-700 dark:text-yellow-500 mt-1">
              System-level operations like database reset, full data export, and
              factory reset will be available in future updates.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-800 last:border-0">
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}

// ==================== Reusable Components ====================

const inputClass =
  "w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function Toggle({ label, description, checked, onChange, danger }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-slate-800/50 mb-3">
      <div className="flex-1 min-w-0">
        <div
          className={`font-semibold text-sm ${danger ? "text-red-600" : ""}`}
        >
          {label}
        </div>
        <div className="text-xs text-gray-500 mt-0.5">{description}</div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors cursor-pointer flex-shrink-0 ml-3 ${
          checked
            ? danger
              ? "bg-red-500"
              : "bg-primary"
            : "bg-gray-300 dark:bg-slate-700"
        }`}
      >
        <div
          className={`absolute top-0.5 h-5 w-5 bg-white rounded-full shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function Card({ title, description, onSave, saving, children }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
      <div className="mb-4">
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <div className="space-y-4">{children}</div>
      <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-800 flex justify-end">
        <button
          onClick={onSave}
          disabled={saving}
          className="bg-primary hover:bg-primary-hover text-white font-semibold px-5 py-2.5 rounded-xl disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
