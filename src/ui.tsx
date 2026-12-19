import type { ComponentProps, ReactNode } from "react"

export function Field({ label, ...props }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <input className="rounded border border-neutral-300 px-3 py-2 text-base" {...props} />
    </label>
  )
}

export function Button(props: ComponentProps<"button">) {
  return (
    <button
      className="rounded bg-neutral-900 px-3 py-2 text-white disabled:opacity-50"
      {...props}
    />
  )
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm text-red-600">
      {children}
    </p>
  )
}

export function Form({
  title,
  onSubmit,
  children,
}: {
  title: string
  onSubmit: () => Promise<void>
  children: ReactNode
}) {
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit()
      }}
    >
      <h1 className="text-2xl font-semibold">{title}</h1>
      {children}
    </form>
  )
}

type UserError =
  | { error: "PASSWORD_TOO_SHORT"; minimumLength: number }
  | { error: "PASSWORD_TOO_LONG"; maximumLength: number }
  | { error: "RATE_LIMITED"; retryAfterMs: number }
  | { error: "OTHER_ERROR"; cause?: unknown }
  | { error: string }

const messages: Record<string, string> = {
  USER_NOT_FOUND: "No account with that email. Make sure you validated your email.",
  INVALID_CREDENTIALS: "Incorrect email or password.",
  INVALID_EMAIL: "That email address doesn't look valid.",
  EMAIL_TAKEN: "An account already exists with that email.",
  EMAIL_NOT_FOUND: "No account exists with that email.",
  PASSWORD_HAS_SURROUNDING_WHITESPACE: "Password can't start or end with whitespace.",
  PASSWORD_TOO_COMMON: "That password is too common. Pick another one.",
  MISSING_SECRET: "Open this link in the browser where you started.",
  INVALID_CHALLENGE: "This link is no longer valid. It may have expired or been used.",
  INCORRECT_CODE: "This is not the latest link. Open the newest email we sent.",
}

export function errorMessage(userError: UserError): string {
  if ("minimumLength" in userError) {
    return `Password must be at least ${userError.minimumLength} characters.`
  }
  if ("maximumLength" in userError) {
    return `Password must be at most ${userError.maximumLength} characters.`
  }
  if ("retryAfterMs" in userError) {
    return `Too many attempts. Try again in ${Math.ceil(userError.retryAfterMs / 1000)} seconds.`
  }
  if ("cause" in userError) console.error(userError.cause)
  return messages[userError.error] ?? "Something went wrong. Please try again."
}
