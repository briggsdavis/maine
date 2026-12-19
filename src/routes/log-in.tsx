import { useSignInWithEmailPassword } from "@convex-dev/auth/methods/email-password/react"
import { useState } from "react"
import { Link } from "react-router"
import { api } from "../../convex/_generated/api"
import { Alert, Button, errorMessage, Field, Form } from "../ui.tsx"

export function LogIn() {
  const { signIn, pending } = useSignInWithEmailPassword(api.auth)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  return (
    <>
      <Form
        title="Log in"
        onSubmit={async () => {
          setError(null)
          const result = await signIn({ email, password })
          if (result.status !== "complete") setError(errorMessage(result.userError))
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
          autoComplete="current-password"
          required
          disabled={pending}
        />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={pending}>
          {pending ? "Logging in..." : "Log in"}
        </Button>
      </Form>
      <p className="text-sm">
        No account?{" "}
        <Link className="underline" to="/signup">
          Sign up
        </Link>
      </p>
      <p className="text-sm">
        <Link className="underline" to="/forgot-password">
          Forgot your password?
        </Link>
      </p>
    </>
  )
}
