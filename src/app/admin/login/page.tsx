import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { login } from "./actions";

export default function AdminLoginPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <h1 className="font-heading text-2xl font-bold">Admin</h1>
      <p className="mt-1 text-sm text-muted-foreground">Enter the admin secret to continue.</p>
      <form action={login} className="mt-6 space-y-4">
        <Input type="password" name="secret" label="Admin secret" required autoFocus />
        {searchParams.error && <p className="text-sm text-destructive">Incorrect secret.</p>}
        <Button type="submit" className="w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}
