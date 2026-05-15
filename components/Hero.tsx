"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-background">
      {/* Background Glow Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-primary/20 blur-3xl rounded-full animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent/20 blur-3xl rounded-full animate-pulse delay-1000" />

        {/* Floating Grid */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 w-full pt-28">
        <div className="max-w-4xl mx-auto text-center">
          {/* Overline */}
          <div className="overflow-hidden mb-8">
            <p className="text-xs uppercase tracking-[0.35em] text-primary animate-fade-up">
              Curated Collection
            </p>
          </div>

          {/* Main Heading */}
          <div className="overflow-hidden">
            <h1
              className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-semibold tracking-tight leading-[0.9] mb-8 animate-fade-up text-balance"
              style={{ animationDelay: "0.1s" }}
            >
              Discover
              <br />
              <span className="italic font-serif bg-gradient-to-r from-primary via-white to-accent bg-clip-text text-transparent animate-gradient">
                Quality
              </span>{" "}
              Products
            </h1>
          </div>

          {/* Subtitle */}
          <div className="overflow-hidden">
            <p
              className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 animate-fade-up leading-relaxed"
              style={{ animationDelay: "0.25s" }}
            >
              Explore our curated collection of premium products.
              Beautifully crafted experiences where quality meets
              affordability.
            </p>
          </div>

          {/* CTA Buttons */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-5 animate-fade-up"
            style={{ animationDelay: "0.4s" }}
          >
            <Link
              href="/products"
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-primary px-8 py-4 text-sm tracking-wide text-primary-foreground transition-all duration-500 hover:scale-105 hover:shadow-[0_0_40px_rgba(124,58,237,0.5)]"
            >
              <span className="relative z-10">Shop Now</span>

              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 relative z-10" />

              <span className="absolute inset-0 bg-gradient-to-r from-primary via-accent to-primary opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </Link>

            <Link
              href="/categories"
              className="group inline-flex items-center gap-3 rounded-full border border-border/70 bg-white/5 backdrop-blur-md px-8 py-4 text-sm tracking-wide transition-all duration-300 hover:border-primary hover:bg-white/10 hover:scale-105"
            >
              Browse Categories

              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>

        {/* Floating Cards */}
        <div className="hidden lg:block">
          <div className="absolute left-10 top-1/3 glass rounded-2xl p-5 animate-float shadow-2xl">
            <p className="text-sm text-muted-foreground mb-1">
              Premium Quality
            </p>
            <p className="text-2xl font-semibold">100%</p>
          </div>

          <div className="absolute right-10 top-1/2 glass rounded-2xl p-5 animate-float-delayed shadow-2xl">
            <p className="text-sm text-muted-foreground mb-1">
              Fast Delivery
            </p>
            <p className="text-2xl font-semibold">24H</p>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-28 pt-12 border-t border-border/50">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 max-w-3xl mx-auto text-center">
            {[
              {
                number: "10K+",
                label: "Happy Customers",
              },
              {
                number: "500+",
                label: "Products",
              },
              {
                number: "4.9",
                label: "Rating",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="group animate-fade-up"
                style={{
                  animationDelay: `${0.5 + i * 0.15}s`,
                }}
              >
                <p className="text-4xl lg:text-5xl font-light mb-2 transition-transform duration-300 group-hover:scale-110">
                  {item.number}
                </p>

                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
