/** Every address of the admin, for the build to save. Its pages are in admin.tsx. */
const pages = [
  "/admin/analytics",
  "/admin/service-area",
  "/admin/site/home",
  "/admin/site/services",
  "/admin/site/past-work",
  "/admin/site/service-area",
  "/admin/site/contact",
  "/admin/site/faq",
  "/admin/contacts",
  "/admin/marketing/popups",
  "/admin/marketing/bars",
  "/admin/emails",
  "/admin/tutorial",
] as const
export type AdminPath = (typeof pages)[number]
export const adminPaths = ["/admin", ...pages]
