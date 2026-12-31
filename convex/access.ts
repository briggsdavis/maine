import { ConvexError } from "convex/values"
import { env } from "./_generated/server"

/*
 * Who may do what in /admin. It has no login yet, so replace both of these with a real sign-in
 * check before launch; a signed-in user is not enough by itself, as anyone can sign up.
 */

/**
 * Whether the private parts (customer details, emails and analytics) may be read. They stay shut
 * unless ADMIN_OPEN is set to "true" on the deployment, which is meant for a developer's own
 * machine only.
 */
export const adminOpen = () => env.ADMIN_OPEN === "true"

export function requireAdmin() {
  if (!adminOpen()) throw new ConvexError("This part of the admin is locked")
}

/** Whether the site's own content may be changed. Open to anyone who finds /admin, as requested. */
const editOpen = () => true

export function requireEditor() {
  if (!editOpen()) throw new ConvexError("Please log in first")
}
