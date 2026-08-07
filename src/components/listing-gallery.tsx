"use client";

import * as React from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";

export function ListingGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = React.useState(0);

  return (
    <div className="flex flex-col gap-3 sm:flex-row-reverse">
      <div className="relative aspect-square flex-1 overflow-hidden rounded-xl bg-muted">
        <Image
          key={active}
          src={images[active]}
          alt={name}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="animate-fade-in object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="flex gap-2 sm:flex-col">
          {images.map((image, index) => (
            <button
              key={image}
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1} of ${name}`}
              aria-current={index === active}
              className={cn(
                "relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-2 ring-offset-2 ring-offset-background transition-colors",
                index === active ? "ring-primary" : "ring-transparent hover:ring-border",
              )}
            >
              <Image src={image} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
