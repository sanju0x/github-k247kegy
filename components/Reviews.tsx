"use client";

import { Star, ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

const reviews = [
  {
    name: "Priya S.",
    location: "Mumbai",
    text: "Absolutely love the quality! Fast shipping and the product exceeded my expectations.",
    rating: 5,
  },
  {
    name: "Rahul V.",
    location: "Delhi",
    text: "Best online shopping experience. The customer service team was incredibly helpful.",
    rating: 5,
  },
  {
    name: "Ananya R.",
    location: "Bangalore",
    text: "The attention to detail is amazing. Packaging was beautiful and quality is top-notch.",
    rating: 5,
  },
];

export default function Reviews() {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((prev) => (prev + 1) % reviews.length);
  const prev = () => setCurrent((prev) => (prev - 1 + reviews.length) % reviews.length);

  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Testimonials</p>
          <h2 className="text-3xl lg:text-4xl font-normal tracking-tight">
            What Our Customers Say
          </h2>
        </div>

        {/* Review Card */}
        <div className="max-w-2xl mx-auto text-center">
          {/* Stars */}
          <div className="flex justify-center gap-1 mb-8">
            {[...Array(reviews[current].rating)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-foreground" />
            ))}
          </div>

          {/* Quote */}
          <blockquote className="text-2xl lg:text-3xl font-light leading-relaxed mb-8 text-balance">
            &ldquo;{reviews[current].text}&rdquo;
          </blockquote>

          {/* Author */}
          <div className="mb-12">
            <p className="font-medium">{reviews[current].name}</p>
            <p className="text-sm text-muted-foreground">{reviews[current].location}</p>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={prev}
              className="w-12 h-12 rounded-full border border-border flex items-center justify-center hover:border-foreground transition-colors duration-300"
              aria-label="Previous review"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex gap-2">
              {reviews.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                    i === current ? "bg-foreground" : "bg-border"
                  }`}
                  aria-label={`Go to review ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="w-12 h-12 rounded-full border border-border flex items-center justify-center hover:border-foreground transition-colors duration-300"
              aria-label="Next review"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
