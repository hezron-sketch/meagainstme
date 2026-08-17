import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { Logo } from "@/components/logo";
import { WHATSAPP_NUMBER } from "@/lib/site-config";

// Local Kenyan format for display (2547XXXXXXXX -> 07XXXXXXXX); wa.me link keeps the full number.
const displayPhone = WHATSAPP_NUMBER.startsWith("254")
  ? "0" + WHATSAPP_NUMBER.slice(3)
  : WHATSAPP_NUMBER;

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-14 text-sm sm:grid-cols-3 sm:px-6">
        <div>
          <h3 className="font-semibold text-primary-foreground">Customers</h3>
          <ul className="mt-4 space-y-3 text-primary-foreground/70">
            <li>
              <Link href="/shop" className="hover:text-secondary">
                Shop
              </Link>
            </li>
            <li>
              <Link href="/account" className="hover:text-secondary">
                My Account
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-semibold text-primary-foreground">Policies</h3>
          <ul className="mt-4 space-y-3 text-primary-foreground/70">
            <li>
              <Link href="/returns" className="hover:text-secondary">
                Returns & Warranty
              </Link>
            </li>
          </ul>
        </div>

        <div className="sm:text-right">
          <Logo className="text-base text-primary-foreground" />

          {WHATSAPP_NUMBER && (
            <div className="mt-6">
              <p className="font-semibold text-primary-foreground">Chat with us</p>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex items-center gap-1.5 text-primary-foreground/70 hover:text-secondary sm:justify-end"
              >
                <MessageCircle className="h-4 w-4" /> {displayPhone}
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-primary-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-primary-foreground/50 sm:px-6">
          © {new Date().getFullYear()} Localhost Limited. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
