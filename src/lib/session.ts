import { cookies } from "next/headers";
import { AUTH_COOKIE, USER_COOKIE, TRAVELERS, getAppPassword, type Traveler } from "@/lib/travelers";

export { AUTH_COOKIE, USER_COOKIE, TRAVELERS, getAppPassword };
export type { Traveler };

export async function isAuthenticated() {
  const store = await cookies();
  return store.get(AUTH_COOKIE)?.value === getAppPassword();
}

export async function getActiveUser(): Promise<Traveler> {
  const store = await cookies();
  const value = store.get(USER_COOKIE)?.value;
  if (value && (TRAVELERS as readonly string[]).includes(value)) {
    return value as Traveler;
  }
  return TRAVELERS[0];
}
