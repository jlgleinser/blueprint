export const PRODUCT_NAME = "Blueprint for a Life";

/** Logged-in navigation shows a profile control. Logged-out navigation shows log in and sign up. */
export function headerActions(signedIn: boolean): "profile" | "auth" {
  return signedIn ? "profile" : "auth";
}
