export const CATEGORIES = [
  "Games",
  "Social",
  "Finance & Payments",
  "Marketplace",
  "Utilities",
  "Education",
  "Entertainment",
  "Developer Tools",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];
