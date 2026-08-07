import Link from "next/link";

import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted-foreground sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo className="text-base text-foreground" />
            <p className="mt-1 max-w-sm">Localhost Limited — helping Nairobi tenants find a home, fast.</p>
          </div>
          <div className="flex gap-6">
            <Link href="/listings" className="hover:text-foreground">
              Browse listings
            </Link>
            <Link href="/listings/new" className="hover:text-foreground">
              Post a listing
            </Link>
          </div>
        </div>
        <p className="mt-8 text-xs">© {new Date().getFullYear()} Localhost Limited. All rights reserved.</p>
      </div>
    </footer>
  );
}
