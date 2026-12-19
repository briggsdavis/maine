import { useAuthActions } from "@convex-dev/auth/react"
import { useConvexAuth } from "convex/react"
import type { ReactNode } from "react"
import { Link, Navigate, Route, Routes } from "react-router"
import { LogIn } from "./routes/log-in.tsx"
import { RequestReset } from "./routes/request-reset.tsx"
import { ResetPassword } from "./routes/reset-password.tsx"
import { SignUp } from "./routes/sign-up.tsx"
import { ValidateEmail } from "./routes/validate-email.tsx"
import { Button } from "./ui.tsx"

function App() {
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-8">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            <GuestOnly>
              <LogIn />
            </GuestOnly>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnly>
              <SignUp />
            </GuestOnly>
          }
        />
        <Route path="/forgot-password" element={<RequestReset />} />
        <Route path="/validate-email" element={<ValidateEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </main>
  )
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useConvexAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : children
}

function Home() {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const { signOut } = useAuthActions()

  if (isLoading) return <p>Loading...</p>
  if (!isAuthenticated) {
    return (
      <>
        <h1 className="text-2xl font-semibold">maine</h1>
        <div className="flex gap-4">
          <Link className="underline" to="/login">
            Log in
          </Link>
          <Link className="underline" to="/signup">
            Sign up
          </Link>
        </div>
      </>
    )
  }
  return (
    <>
      <h1 className="text-2xl font-semibold">You're signed in</h1>
      <Button onClick={() => void signOut()}>Sign out</Button>
    </>
  )
}

export default App
