"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const categories = [
  {
    name: "Fashion",
    count: "120+ Products",
    href: "/categories/fashion",
  },
  {
    name: "Electronics",
    count: "85+ Products",
    href: "/categories/electronics",
  },
  {
    name: "Home",
    count: "65+ Products",
    href: "/categories/home",
  },
  {
    name: "Watches",
    count: "40+ Products",
    href: "/categories/watches",
  },
  {
    name: "Beauty",
    count: "90+ Products",
    href: "/categories/beauty",
  },
];

export default function Categories() {
  return (
    <section className="py-24 lg:py-32 bg-background">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-end justify-between mb-16">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Categories</p>
            <h2 className="text-3xl lg:text-4xl font-normal tracking-tight">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="hidden sm:inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-300"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Categories List */}
        <div className="space-y-0">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              href={category.href}
              className="group flex items-center justify-between py-6 border-b border-border hover:border-foreground transition-colors duration-500"
            >
              <div className="flex items-baseline gap-4">
                <span className="text-xs text-muted-foreground tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-2xl lg:text-3xl font-normal tracking-tight group-hover:translate-x-2 transition-transform duration-500">
                  {category.name}
                </h3>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-sm text-muted-foreground hidden sm:block">
                  {category.count}
                </span>
                <ArrowRight className="w-5 h-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500" />
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile View All */}
        <div className="mt-8 sm:hidden">
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-300"
          >
            View All Categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
