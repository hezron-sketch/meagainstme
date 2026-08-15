import Link from "next/link";

import { Button } from "@/components/ui/button";
import { GrainyBlob } from "@/components/grainy-blob";
import { CornerBrackets } from "@/components/corner-brackets";

export function ShopComingSoon() {
  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 text-center sm:px-6">
      <GrainyBlob />
      <div className="relative mx-auto max-w-lg px-8 py-10 sm:px-14 sm:py-14">
        <CornerBrackets />
        <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
          Shop coming soon
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-muted-foreground">
          We're putting the finishing touches on the store. Check back shortly.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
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
