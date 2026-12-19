import { useCompletePasswordRecovery } from "@convex-dev/auth/methods/email-password/react"
import { useState } from "react"
import { Link, Navigate, useSearchParams } from "react-router"
import { api } from "../../convex/_generated/api"
import { Alert, Button, errorMessage, Field, Form } from "../ui.tsx"

export function ResetPassword() {
  const [params] = useSearchParams()
  const code = params.get("code")
  if (code === null) return <p>This link is incomplete. Use the link from your email.</p>
  return <ResetPasswordWithCode emailCode={code} />
}

function ResetPasswordWithCode({ emailCode }: { emailCode: string }) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode })
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  if (state.status === "loading") return <p>Checking the link...</p>
  if (state.status === "complete") return <Navigate to="/" replace />
  if (state.status === "error") {
    return (
      <>
        <h1 className="text-2xl font-semibold">Could not reset your password</h1>
        <Alert>{errorMessage(state.userError)}</Alert>
        <Link className="text-sm underline" to="/forgot-password">
          Request a new link
        </Link>
      </>
    )
  }

  return (
    <Form
      title="Choose a new password"
      onSubmit={async () => {
        setError(null)
        const result = await state.completePasswordRecovery({ newPassword: password })
        if (result.status !== "complete") setError(errorMessage(result.userError))
      }}
    >
      <Field
        label="New password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="new-password"
        required
        disabled={state.pending}
      />
      {error && <Alert>{error}</Alert>}
      <Button type="submit" disabled={state.pending}>
        {state.pending ? "Resetting..." : "Reset password"}
      </Button>
    </Form>
  )
}
