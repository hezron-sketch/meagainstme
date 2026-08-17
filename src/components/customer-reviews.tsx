import { Star } from "lucide-react";

import { Card } from "@/components/ui/card";

// ponytail: placeholder testimonials for launch styling — swap for real customer
// reviews (and drop the aggregate rating below) before this goes live.
const REVIEWS = [
  {
    product: "Velvet Matte Liquid Lipstick Trio",
    quote: "The shades are gorgeous and it really does last all day. Ordered two more sets already.",
    name: "Njeri W.",
    rating: 5,
  },
  {
    product: "Smart Bracelet Fitness Tracker",
    quote: "Tracks my steps and heart rate accurately, and the battery easily lasts a week.",
    name: "Brian O.",
    rating: 5,
  },
  {
    product: "Round LED Vanity Mirror",
    quote: "The light is so even for makeup, and it's compact enough for my desk. Arrived in Nairobi the next day.",
    name: "Amina H.",
    rating: 4,
  },
];

const AGGREGATE_RATING = 4.8;

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < count ? "fill-primary text-primary" : "fill-muted text-muted"}`}
        />
      ))}
    </div>
  );
}

export function CustomerReviews() {
  return (
    <section className="bg-muted/50 py-16">
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
        <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
          Customer Reviews
        </h2>
        <div className="mt-3 flex items-center justify-center gap-2">
          <Stars count={5} />
          <span className="text-sm font-semibold">{AGGREGATE_RATING} / 5</span>
        </div>
        <p className="mt-1 text-muted-foreground">See why shoppers across Kenya trust Lolim.</p>

        <div className="mt-10 grid grid-cols-1 gap-5 text-left sm:grid-cols-3">
          {REVIEWS.map((review) => (
            <Card
              key={review.name}
              className="p-5 shadow-[0_2px_4px_0_rgba(17,15,21,0.05)]"
            >
              <p className="text-sm font-semibold text-primary">{review.product}</p>
              <p className="mt-2 text-sm text-muted-foreground">&ldquo;{review.quote}&rdquo;</p>
              <p className="mt-4 text-sm font-medium">— {review.name}</p>
              <div className="mt-2">
                <Stars count={review.rating} />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
