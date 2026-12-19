export function getAppUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "MindWeave",
  tagline: "Weave your thoughts into stories of healing",
  description:
    "A private journaling space that weaves your daily writing into gentle weekly stories and grounded emotional reflections.",
  url: getAppUrl(),
  ogImage: "/og-image.png",
  links: {
    privacy: "/privacy",
    terms: "/terms",
  },
} as const;
