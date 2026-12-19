import { useCompleteSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react"
import { Link, useSearchParams } from "react-router"
import { api } from "../../convex/_generated/api"
import { Alert, errorMessage } from "../ui.tsx"

export function ValidateEmail() {
  const [params] = useSearchParams()
  const code = params.get("code")
  if (code === null) return <p>This link is incomplete. Use the link from your email.</p>
  return <ValidateEmailWithCode emailCode={code} />
}

function ValidateEmailWithCode({ emailCode }: { emailCode: string }) {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode })

  if (state.status === "loading") return <p>Validating your email...</p>
  if (state.status === "complete") {
    return (
      <>
        <h1 className="text-2xl font-semibold">Email validated</h1>
        <p>
          You're signed in.{" "}
          <Link className="underline" to="/">
            Continue
          </Link>
        </p>
      </>
    )
  }
  return (
    <>
      <h1 className="text-2xl font-semibold">Could not validate your email</h1>
      <Alert>{errorMessage(state.userError)}</Alert>
      <Link className="text-sm underline" to="/signup">
        Sign up again
      </Link>
    </>
  )
}
