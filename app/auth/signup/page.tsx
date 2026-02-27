import SignupForm from "@/components/signup-form"

export const metadata = {
  title: "Sign Up | DriveHub",
  description: "Create a new DriveHub account",
}

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <SignupForm />
    </main>
  )
}
