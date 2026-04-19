import { LoginForm } from "./login-form";
import { GraduationCap } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen grid place-items-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-6">
          <GraduationCap className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold">CHMS</h1>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
