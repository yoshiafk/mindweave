import { Resend } from "resend";
import { getAppUrl } from "@/config/site";
import {
  buildAccountClosedEmail,
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
  buildPremiumThankYouEmail,
  buildSubscriptionCanceledEmail,
  buildSubscriptionEndedEmail,
  buildWeeklyStoryReadyEmail,
  buildWelcomeVerificationEmail,
} from "@/lib/email-templates";

const DEFAULT_EMAIL_FROM = "MindWeave <noreply@mindweave.yoshiafk.dev>";

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

/**
 * Dispatches an email through Resend when configured, or prints a structured
 * dev summary when RESEND_API_KEY is unset. Never throws into caller flows.
 */
export async function sendEmail({
  to,
  subject,
  html,
  text,
  tag,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
  tag: string;
}): Promise<EmailSendResult> {
  const resend = getResendClient();
  if (!resend) {
    console.log(
      `\n[DEV EMAIL:${tag}] To: ${to}\n[DEV EMAIL:${tag}] Subject: ${subject}\n${text}\n`
    );
    return { sent: false, skipped: true };
  }

  try {
    const from = process.env.EMAIL_FROM?.trim() || DEFAULT_EMAIL_FROM;
    const response = await resend.emails.send({
      from,
      to,
      subject,
      html,
      text,
    });

    if (response.error) {
      console.error(`Email send failed (${tag}):`, response.error.message);
      return { sent: false, error: response.error.message };
    }

    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    console.error(`Email send threw (${tag}):`, message);
    return { sent: false, error: message };
  }
}

export async function sendWelcomeVerificationEmail({
  to,
  name,
  token,
}: {
  to: string;
  name: string;
  token: string;
}) {
  const verifyUrl = `${getAppUrl()}/verify-email?token=${encodeURIComponent(token)}`;
  const email = buildWelcomeVerificationEmail({ name, verifyUrl });
  return sendEmail({ to, ...email, tag: "welcome_verify" });
}

export async function sendPasswordResetEmail({
  to,
  name,
  token,
}: {
  to: string;
  name: string;
  token: string;
}) {
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  const email = buildPasswordResetEmail({ name, resetUrl });
  return sendEmail({ to, ...email, tag: "password_reset" });
}

export async function sendPasswordChangedEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}) {
  const forgotPasswordUrl = `${getAppUrl()}/forgot-password`;
  const email = buildPasswordChangedEmail({ name, forgotPasswordUrl });
  return sendEmail({ to, ...email, tag: "password_changed" });
}

export async function sendAccountClosedEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}) {
  const email = buildAccountClosedEmail({ name });
  return sendEmail({ to, ...email, tag: "account_closed" });
}

export async function sendPremiumThankYouEmail({
  to,
  name,
  billingCycle,
  renewalDate,
}: {
  to: string;
  name: string;
  billingCycle: "monthly" | "annual";
  renewalDate?: Date | null;
}) {
  const appUrl = getAppUrl();
  const email = buildPremiumThankYouEmail({
    name,
    billingCycle,
    renewalDate,
    journalUrl: `${appUrl}/journal`,
    subscriptionUrl: `${appUrl}/settings/subscription`,
  });
  return sendEmail({ to, ...email, tag: "premium_thank_you" });
}

export async function sendSubscriptionCanceledEmail({
  to,
  name,
  accessUntilDate,
}: {
  to: string;
  name: string;
  accessUntilDate?: Date | null;
}) {
  const subscriptionUrl = `${getAppUrl()}/settings/subscription`;
  const email = buildSubscriptionCanceledEmail({
    name,
    accessUntilDate,
    subscriptionUrl,
  });
  return sendEmail({ to, ...email, tag: "subscription_canceled" });
}

export async function sendSubscriptionEndedEmail({
  to,
  name,
}: {
  to: string;
  name: string;
}) {
  const appUrl = getAppUrl();
  const email = buildSubscriptionEndedEmail({
    name,
    pricingUrl: `${appUrl}/pricing`,
    journalUrl: `${appUrl}/journal`,
  });
  return sendEmail({ to, ...email, tag: "subscription_ended" });
}

export async function sendWeeklyStoryReadyEmail({
  to,
  name,
  storyId,
  storyTitle,
}: {
  to: string;
  name: string;
  storyId: number;
  storyTitle: string;
}) {
  const appUrl = getAppUrl();
  const email = buildWeeklyStoryReadyEmail({
    name,
    storyTitle,
    storyUrl: `${appUrl}/stories/${storyId}`,
    settingsUrl: `${appUrl}/settings`,
  });
  return sendEmail({ to, ...email, tag: "weekly_story_ready" });
}
