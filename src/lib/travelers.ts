export const TRAVELERS = ["Bjarke", "Ida"] as const;
export type Traveler = (typeof TRAVELERS)[number];

export const AUTH_COOKIE = "asien_auth";
export const USER_COOKIE = "asien_user";

export function getAppPassword() {
  return process.env.APP_PASSWORD || "asien2026";
}
