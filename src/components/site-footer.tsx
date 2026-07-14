import Link from "next/link";

import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-muted-foreground sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo className="text-base text-foreground" />
            <p className="mt-1 max-w-sm">
              Localhost Limited — electronics, sourced and shipped without the markup.
            </p>
          </div>
          <div className="flex gap-6">
            <Link href="/shop" className="hover:text-foreground">
              Shop
            </Link>
            <Link href="/returns" className="hover:text-foreground">
              Returns & Warranty
            </Link>
          </div>
        </div>
        <p className="mt-8 text-xs">© {new Date().getFullYear()} Localhost Limited. All rights reserved.</p>
      </div>
    </footer>
  );
}
