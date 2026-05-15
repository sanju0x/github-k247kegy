import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function Banner() {
  return (
    <section className="py-24 lg:py-32">
      <div className="max-w-6xl mx-auto px-6">
        <div className="relative overflow-hidden bg-foreground text-background rounded-lg p-12 lg:p-20">
          <div className="relative z-10 max-w-xl">
            <p className="text-xs uppercase tracking-[0.2em] text-background/60 mb-6">
              Limited Time Offer
            </p>
            
            <h2 className="text-4xl lg:text-5xl xl:text-6xl font-normal tracking-tight mb-6 leading-[1.1]">
              Up to 40% Off
              <br />
              <span className="text-background/60">Selected Items</span>
            </h2>
            
            <p className="text-background/70 mb-10 max-w-md">
              Premium products at unbeatable prices. Limited stock available.
            </p>

            <Link
              href="/products?sale=true"
              className="inline-flex items-center gap-3 px-8 py-4 bg-background text-foreground text-sm tracking-wide rounded-full hover:opacity-90 transition-opacity duration-300"
            >
              Shop the Sale
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Decorative circle */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 border border-background/10 rounded-full" />
          <div className="absolute -right-10 -bottom-10 w-60 h-60 border border-background/10 rounded-full" />
        </div>
      </div>
    </section>
  );
}
