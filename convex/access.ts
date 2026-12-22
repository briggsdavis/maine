import { env } from "./_generated/server"

/**
 * Whether the private parts of /admin (customer details and analytics) may be read. The admin has
 * no login yet, so these stay shut unless ADMIN_OPEN is set to "true" on the deployment, which is
 * meant for a developer's own machine only. Replace this with a real sign-in check before launch;
 * a signed-in user is not enough by itself, as anyone can sign up.
 */
export const adminOpen = () => env.ADMIN_OPEN === "true"
