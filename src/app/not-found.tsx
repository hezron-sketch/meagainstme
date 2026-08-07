import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GrainyBlob } from "@/components/grainy-blob";
import { CornerBrackets } from "@/components/corner-brackets";

export default function NotFound() {
  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 text-center sm:px-6">
      <GrainyBlob />
      <div className="relative mx-auto max-w-lg px-8 py-10 sm:px-14 sm:py-14">
        <CornerBrackets />
        <p className="font-heading text-6xl font-bold tracking-tight text-primary sm:text-7xl">404</p>
        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-muted-foreground">
          The page you're looking for doesn't exist or may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/listings">
            <Button size="lg">
              Browse listings <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/">
            <Button size="lg" variant="outline">
              Back home
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
