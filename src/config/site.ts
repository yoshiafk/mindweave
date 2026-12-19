export const siteConfig = {
  name: "MindWeave",
  tagline: "Weave your thoughts into stories of healing",
  description:
    "A private journaling space that weaves your daily writing into gentle weekly stories and grounded emotional reflections.",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ogImage: "/og-image.png",
  links: {
    privacy: "/privacy",
    terms: "/terms",
  },
} as const;
