import { useSignUpWithEmailPassword } from "@convex-dev/auth/methods/email-password/react"
import { useState } from "react"
import { Link } from "react-router"
import { api } from "../../convex/_generated/api"
import { Alert, Button, errorMessage, Field, Form } from "../ui.tsx"

export function SignUp() {
  const { signUp, pending } = useSignUpWithEmailPassword(api.auth)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  if (sentTo !== null) {
    return (
      <>
        <h1 className="text-2xl font-semibold">Check your email</h1>
        <p>
          We sent a link to <strong>{sentTo}</strong>. Open it in this browser to finish signing up.
        </p>
      </>
    )
  }

  return (
    <>
      <Form
        title="Sign up"
        onSubmit={async () => {
          setError(null)
          const result = await signUp({ email, password })
          if (result.success) setSentTo(email)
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
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
          disabled={pending}
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={pending}>
          {pending ? "Creating account..." : "Create account"}
        </Button>
      </Form>
      <p className="text-sm">
        Have an account?{" "}
        <Link className="underline" to="/login">
          Log in
        </Link>
      </p>
    </>
  )
}
