import { useStartPasswordRecovery } from "@convex-dev/auth/methods/email-password/react"
import { useState } from "react"
import { Link } from "react-router"
import { api } from "../../convex/_generated/api"
import { Alert, Button, errorMessage, Field, Form } from "../ui.tsx"

export function RequestReset() {
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth)
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (sentTo !== null) {
    return (
      <>
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p>
          We sent a reset link to <strong>{sentTo}</strong>. Open it in this browser within 10
          minutes.
        </p>
      </>
    )
  }

  return (
    <>
      <Form
        title="Reset your password"
        onSubmit={async () => {
          setError(null)
          const result = await startPasswordRecovery({ email })
          if (result.success) setSentTo(result.sentTo)
          else setError(errorMessage(result.userError))
        }}
      >
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          required
          disabled={pending}
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={pending}>
          {pending ? "Sending..." : "Send reset link"}
        </Button>
      </Form>
      <Link className="text-sm underline" to="/login">
        Back to log in
      </Link>
    </>
  )
}
