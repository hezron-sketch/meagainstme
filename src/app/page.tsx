import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GrainyBlob } from "@/components/grainy-blob";
import { CornerBrackets } from "@/components/corner-brackets";

export default function HomePage() {
  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 text-center sm:px-6">
      <GrainyBlob />
      <div className="relative mx-auto max-w-4xl px-8 py-10 sm:px-14 sm:py-14">
        <CornerBrackets />
        <p className="text-sm font-medium text-primary">Localhost Limited</p>
        <h1 className="mt-3 font-heading text-4xl font-bold tracking-tight sm:text-6xl">
          Everyday tech,
          <br />
          without the markup.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Lolim sources electronics directly from vetted suppliers and ships them straight to you
          — no showroom, no middleman, no fuss.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop">
            <Button size="lg">
              Shop all products <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
