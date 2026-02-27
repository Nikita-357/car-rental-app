import LoginForm from "@/components/login-form"

export const metadata = {
  title: "Sign In | DriveHub",
  description: "Sign in to your DriveHub account",
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <LoginForm />
    </main>
  )
}
