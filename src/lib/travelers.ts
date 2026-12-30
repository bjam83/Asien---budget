export const TRAVELERS = ["Bjarke", "Ida"] as const;
export type Traveler = (typeof TRAVELERS)[number];

export const AUTH_COOKIE = "asien_auth";
export const USER_COOKIE = "asien_user";

export function getAppPassword() {
  return process.env.APP_PASSWORD || "asien2026";
}

/**
 * Hver rejsende har sin egen hemmelige widget-token (se .env.example), så en
 * genvej/widget ved hvem der har lagt udgiften ind uden at skulle spørge.
 */
export function travelerForWidgetToken(token: string | null): Traveler | null {
  if (!token) return null;
  if (token === process.env.WIDGET_TOKEN_BJARKE) return "Bjarke";
  if (token === process.env.WIDGET_TOKEN_IDA) return "Ida";
  return null;
}
