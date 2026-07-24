import Link from "next/link";

import { requireAdmin } from "@/lib/admin-auth";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

import { logout } from "./actions";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  requireAdmin();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-baseline gap-2">
            <Logo className="text-lg" />
            <span className="font-heading text-sm text-muted-foreground">Admin</span>
          </Link>
          <nav className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/admin/orders" className="hover:text-foreground">
              Orders
            </Link>
            <Link href="/admin/products" className="hover:text-foreground">
              Products
            </Link>
            <Link href="/admin/settings" className="hover:text-foreground">
              Settings
            </Link>
          </nav>
        </div>
        <form action={logout}>
          <Button variant="ghost" size="sm" type="submit">
            Log out
          </Button>
        </form>
      </div>
      {children}
    </div>
  );
}
