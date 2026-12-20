import { cookies } from "next/headers";
import type { Coordinates } from "@/lib/coordinates";
import { LOCATION_COOKIE, parseLocationCookie } from "@/lib/near-me";

/** The visitor's saved position, or null if they never shared it. */
export async function getVisitorLocation(): Promise<Coordinates | null> {
  try {
    const store = await cookies();
    return parseLocationCookie(store.get(LOCATION_COOKIE)?.value);
  } catch {
    return null;
  }
}
