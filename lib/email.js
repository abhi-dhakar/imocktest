import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

function emailTemplate({
  title,
  greeting,
  message,
  buttonText,
  buttonUrl,
  footerNote,
}) {
  return `
    <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #2563eb; font-size: 28px; margin: 0;">
          <span style="font-weight: 900;">i</span>MockTest
        </h1>
      </div>

      <div style="background: #f8fafc; border-radius: 16px; padding: 32px;">
        <h2 style="color: #0f172a; font-size: 22px; margin: 0 0 16px;">
          ${greeting}
        </h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
          ${message}
        </p>

        <div style="text-align: center; margin: 32px 0;">
          <a href="${buttonUrl}" style="background: #2563eb; color: white; text-decoration: none; padding: 14px 32px; border-radius: 12px; font-weight: 600; display: inline-block;">
            ${buttonText}
          </a>
        </div>

        <p style="color: #64748b; font-size: 13px; line-height: 1.6; margin: 24px 0 0;">
          Or copy and paste this link in your browser:<br>
          <a href="${buttonUrl}" style="color: #2563eb; word-break: break-all;">${buttonUrl}</a>
        </p>

        <p style="color: #94a3b8; font-size: 12px; margin: 24px 0 0;">
          ${footerNote}
        </p>
      </div>

      <div style="text-align: center; margin-top: 24px; color: #94a3b8; font-size: 12px;">
        © ${new Date().getFullYear()} iMockTest. Fail here. Top there. Celebrate everywhere.
      </div>
    </div>
  `;
}

export async function sendVerificationEmail({ to, url, name }) {
  try {
    await resend.emails.send({
      from: `iMockTest <${process.env.EMAIL_FROM}>`,
      to,
      subject: "Verify your email — iMockTest",
      html: emailTemplate({
        greeting: `Hi ${name || "there"},`,
        message:
          "Welcome to iMockTest! Please verify your email address to activate your account and start practicing mock tests.",
        buttonText: "Verify Email",
        buttonUrl: url,
        footerNote:
          "This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.",
      }),
    });
  } catch (error) {
    console.error("Failed to send verification email:", error);
    throw error;
  }
}

export async function sendResetPasswordEmail({ to, url, name }) {
  try {
    await resend.emails.send({
      from: `iMockTest <${process.env.EMAIL_FROM}>`,
      to,
      subject: "Reset your password — iMockTest",
      html: emailTemplate({
        greeting: `Hi ${name || "there"},`,
        message:
          "We received a request to reset your password. Click the button below to create a new password. If you didn't request this, you can safely ignore this email.",
        buttonText: "Reset Password",
        buttonUrl: url,
        footerNote:
          "This link expires in 1 hour. If you didn't request a password reset, your account is still safe.",
      }),
    });
  } catch (error) {
    console.error("Failed to send reset password email:", error);
    throw error;
  }
}
