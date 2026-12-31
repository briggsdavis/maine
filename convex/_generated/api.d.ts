/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as access from "../access.js";
import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as bars from "../bars.js";
import type * as catalog from "../catalog.js";
import type * as checks from "../checks.js";
import type * as contacts from "../contacts.js";
import type * as defaults from "../defaults.js";
import type * as faqs from "../faqs.js";
import type * as geocode from "../geocode.js";
import type * as leads from "../leads.js";
import type * as marketing from "../marketing.js";
import type * as popups from "../popups.js";
import type * as projects from "../projects.js";
import type * as seed from "../seed.js";
import type * as serviceArea from "../serviceArea.js";
import type * as services from "../services.js";
import type * as siteContent from "../siteContent.js";
import type * as subscribers from "../subscribers.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  access: typeof access;
  analytics: typeof analytics;
  auth: typeof auth;
  bars: typeof bars;
  catalog: typeof catalog;
  checks: typeof checks;
  contacts: typeof contacts;
  defaults: typeof defaults;
  faqs: typeof faqs;
  geocode: typeof geocode;
  leads: typeof leads;
  marketing: typeof marketing;
  popups: typeof popups;
  projects: typeof projects;
  seed: typeof seed;
  serviceArea: typeof serviceArea;
  services: typeof services;
  siteContent: typeof siteContent;
  subscribers: typeof subscribers;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authEmail: import("@convex-dev/auth/components/email/_generated/component.js").ComponentApi<"authEmail">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
};
