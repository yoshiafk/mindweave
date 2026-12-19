import { THEME_PALETTE } from "@/config/theme";
import { escapeHtml } from "@/lib/security";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

interface EmailShellOptions {
  heading: string;
  greetingName: string;
  paragraphs: string[];
  highlights?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  secondaryLabel?: string;
  secondaryUrl?: string;
  footnote?: string;
}

function formatReadableDate(date: Date | null | undefined): string | null {
  if (!date || Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function sanitizeHref(url: string): string {
  if (url.startsWith("https://") || url.startsWith("http://")) {
    return escapeHtml(url);
  }
  return "#";
}

/**
 * Renders the unified MindWeave Linen & Botanical Sage email shell (HTML + plain-text).
 * Escapes all user-supplied text and avoids em dashes across copy.
 */
function renderEmailShell({
  heading,
  greetingName,
  paragraphs,
  highlights,
  ctaLabel,
  ctaUrl,
  secondaryLabel,
  secondaryUrl,
  footnote,
}: EmailShellOptions): { html: string; text: string } {
  const p = THEME_PALETTE.light;
  const safeName = escapeHtml(greetingName || "there");
  const safeHeading = escapeHtml(heading);

  const paragraphsHtml = paragraphs
    .map(
      (line) =>
        `<p style="margin: 0 0 16px; font-size: 15px; line-height: 1.65; color: ${p.ink};">${escapeHtml(line)}</p>`
    )
    .join("\n");

  const highlightsHtml =
    highlights && highlights.length > 0
      ? `<ul style="margin: 0 0 22px; padding-left: 20px; font-size: 14px; line-height: 1.65; color: ${p.ink};">${highlights
          .map((item) => `<li style="margin: 0 0 6px;">${escapeHtml(item)}</li>`)
          .join("")}</ul>`
      : "";

  const ctaHtml =
    ctaLabel && ctaUrl
      ? `<p style="margin: 26px 0 18px;">
          <a href="${sanitizeHref(ctaUrl)}" style="background-color: ${p.brand}; color: ${p.brandForeground}; padding: 12px 24px; text-decoration: none; border-radius: 10px; font-size: 14px; font-weight: 600; display: inline-block;">${escapeHtml(ctaLabel)}</a>
        </p>`
      : "";

  const secondaryHtml =
    secondaryLabel && secondaryUrl
      ? `<p style="margin: 0 0 18px; font-size: 13px; line-height: 1.5; color: ${p.muted};">
          <a href="${sanitizeHref(secondaryUrl)}" style="color: ${p.brand}; text-decoration: underline;">${escapeHtml(secondaryLabel)}</a>
        </p>`
      : "";

  const footnoteText =
    footnote ?? "This is an automated note from MindWeave. Please do not reply directly to this email.";

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeHeading}</title>
  </head>
  <body style="margin: 0; padding: 28px 16px; background-color: ${p.canvas}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${p.ink};">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 560px; margin: 0 auto;">
      <tr>
        <td style="padding: 0 4px 16px;">
          <span style="font-family: Georgia, 'Times New Roman', serif; font-size: 22px; font-weight: 700; color: ${p.brand}; letter-spacing: -0.01em;">MindWeave</span>
        </td>
      </tr>
      <tr>
        <td style="background-color: ${p.card}; border: 1px solid ${p.border}; border-radius: 16px; padding: 32px 28px;">
          <h1 style="margin: 0 0 16px; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; line-height: 1.3; font-weight: 700; color: ${p.brand};">${safeHeading}</h1>
          <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.65; color: ${p.ink};">Hello ${safeName},</p>
          ${paragraphsHtml}
          ${highlightsHtml}
          ${ctaHtml}
          ${secondaryHtml}
          <hr style="border: 0; border-top: 1px solid ${p.border}; margin: 26px 0 16px;" />
          <p style="margin: 0; font-size: 12px; line-height: 1.55; color: ${p.muted};">${escapeHtml(footnoteText)}</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const textParts: string[] = [
    "MindWeave",
    "",
    heading,
    "",
    `Hello ${greetingName || "there"},`,
    "",
    ...paragraphs.map((line) => `${line}\n`),
  ];

  if (highlights && highlights.length > 0) {
    textParts.push(...highlights.map((item) => `- ${item}`), "");
  }
  if (ctaLabel && ctaUrl) {
    textParts.push(`${ctaLabel}: ${ctaUrl}`, "");
  }
  if (secondaryLabel && secondaryUrl) {
    textParts.push(`${secondaryLabel}: ${secondaryUrl}`, "");
  }
  textParts.push("---", footnoteText);

  return { html, text: textParts.join("\n") };
}

export function buildWelcomeVerificationEmail({
  name,
  verifyUrl,
}: {
  name: string;
  verifyUrl: string;
}): RenderedEmail {
  const subject = "Welcome to MindWeave: confirm your email";
  const body = renderEmailShell({
    heading: "Welcome to your quiet space",
    greetingName: name,
    paragraphs: [
      "Thank you for joining MindWeave. Your private journal is ready whenever you want to write.",
      "Please confirm your email address so we can keep your account secure and send optional weekly story notes.",
      "This confirmation link stays active for 24 hours. If you did not create a MindWeave account, you can safely ignore this message.",
    ],
    ctaLabel: "Confirm Email Address",
    ctaUrl: verifyUrl,
  });
  return { subject, ...body };
}

export function buildPasswordResetEmail({
  name,
  resetUrl,
}: {
  name: string;
  resetUrl: string;
}): RenderedEmail {
  const subject = "Reset your MindWeave password";
  const body = renderEmailShell({
    heading: "Reset your password",
    greetingName: name,
    paragraphs: [
      "We received a request to reset your MindWeave password. Use the button below to choose a new one.",
      "This link expires in 1 hour. If you did not request a reset, no changes have been made and you can safely ignore this email.",
    ],
    ctaLabel: "Reset Password",
    ctaUrl: resetUrl,
  });
  return { subject, ...body };
}

export function buildPasswordChangedEmail({
  name,
  forgotPasswordUrl,
}: {
  name: string;
  forgotPasswordUrl: string;
}): RenderedEmail {
  const subject = "Your MindWeave password was updated";
  const body = renderEmailShell({
    heading: "Password updated",
    greetingName: name,
    paragraphs: [
      "This is a quick confirmation that your MindWeave password was just changed.",
      "If you made this change, no further action is needed. If you did not, reset your password right away to protect your journal.",
    ],
    ctaLabel: "Reset Password",
    ctaUrl: forgotPasswordUrl,
  });
  return { subject, ...body };
}

export function buildAccountClosedEmail({
  name,
}: {
  name: string;
}): RenderedEmail {
  const subject = "Your MindWeave account has been closed";
  const body = renderEmailShell({
    heading: "Account closed",
    greetingName: name,
    paragraphs: [
      "Your MindWeave account and all associated journal entries, stories, reflections, and preferences have been permanently removed.",
      "Thank you for spending time writing with us. If you ever want a quiet place to reflect again, you are always welcome back.",
    ],
  });
  return { subject, ...body };
}

export function buildPremiumThankYouEmail({
  name,
  billingCycle,
  renewalDate,
  journalUrl,
  subscriptionUrl,
}: {
  name: string;
  billingCycle: "monthly" | "annual";
  renewalDate?: Date | null;
  journalUrl: string;
  subscriptionUrl: string;
}): RenderedEmail {
  const planLabel = billingCycle === "annual" ? "Annual" : "Monthly";
  const formattedRenewal = formatReadableDate(renewalDate);
  const renewalLine = formattedRenewal
    ? `Your ${planLabel} membership is active and renews on ${formattedRenewal}.`
    : `Your ${planLabel} membership is now active.`;

  const subject = "Thank you for joining MindWeave Premium";
  const body = renderEmailShell({
    heading: "Thank you for supporting MindWeave",
    greetingName: name,
    paragraphs: [
      `We are genuinely grateful that you chose MindWeave Premium. ${renewalLine}`,
      "Everything below is now open inside your journal:",
    ],
    highlights: [
      "Unlimited journal archive and memory calendar",
      "Gentle reflections after each entry",
      "Emotional patterns after 7 days of writing",
      "All 3 story voices: Third Person, Letter, and Chapter",
      "Monthly reflection letter",
      "Download your journal as PDF, TXT, or JSON",
    ],
    ctaLabel: "Open Your Journal",
    ctaUrl: journalUrl,
    secondaryLabel: "Manage your membership",
    secondaryUrl: subscriptionUrl,
  });
  return { subject, ...body };
}

export function buildSubscriptionCanceledEmail({
  name,
  accessUntilDate,
  subscriptionUrl,
}: {
  name: string;
  accessUntilDate?: Date | null;
  subscriptionUrl: string;
}): RenderedEmail {
  const formattedDate = formatReadableDate(accessUntilDate);
  const accessParagraph = formattedDate
    ? `Your MindWeave Premium membership will not renew. You will keep full Premium access through ${formattedDate}.`
    : "Your MindWeave Premium membership has been set to cancel at the end of your current billing period, and you will not be charged again.";

  const subject = "Your MindWeave Premium cancellation is confirmed";
  const body = renderEmailShell({
    heading: "Cancellation confirmed",
    greetingName: name,
    paragraphs: [
      accessParagraph,
      "After that date, your account will quietly move to the Free plan. Your older journal entries remain safely archived and are never deleted.",
    ],
    ctaLabel: "View Membership Details",
    ctaUrl: subscriptionUrl,
  });
  return { subject, ...body };
}

export function buildSubscriptionEndedEmail({
  name,
  pricingUrl,
  journalUrl,
}: {
  name: string;
  pricingUrl: string;
  journalUrl: string;
}): RenderedEmail {
  const subject = "Your MindWeave account has moved to Free";
  const body = renderEmailShell({
    heading: "Your membership period has ended",
    greetingName: name,
    paragraphs: [
      "Your MindWeave Premium period has finished, and your account is now on the Free plan.",
      "Every past entry stays safely archived. You can continue writing daily and return to Premium whenever it feels right.",
    ],
    ctaLabel: "Continue Writing",
    ctaUrl: journalUrl,
    secondaryLabel: "Compare Free and Premium",
    secondaryUrl: pricingUrl,
  });
  return { subject, ...body };
}

export function buildWeeklyStoryReadyEmail({
  name,
  storyTitle,
  storyUrl,
  settingsUrl,
}: {
  name: string;
  storyTitle: string;
  storyUrl: string;
  settingsUrl: string;
}): RenderedEmail {
  const cleanTitle = storyTitle.trim() || "Your Weekly Story";
  const subject = `Your weekly story is ready: ${cleanTitle}`;
  const body = renderEmailShell({
    heading: "A new weekly story is ready",
    greetingName: name,
    paragraphs: [
      `MindWeave has woven your writing from this week into "${cleanTitle}".`,
      "For your privacy, we never include journal text in emails. Sign in whenever you have a quiet moment to read it.",
    ],
    ctaLabel: "Read Your Story",
    ctaUrl: storyUrl,
    secondaryLabel: "Update email preferences",
    secondaryUrl: settingsUrl,
    footnote: "You are receiving this because weekly story emails are turned on in your MindWeave settings.",
  });
  return { subject, ...body };
}
