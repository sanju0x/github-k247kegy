"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitted(true);
    setIsLoading(false);
  };

  return (
    <section className="py-24 lg:py-32 bg-foreground text-background">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-xl mx-auto text-center">
          {isSubmitted ? (
            <div className="animate-fade-up">
              <div className="w-12 h-12 mx-auto mb-6 rounded-full border border-background/20 flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h2 className="text-2xl lg:text-3xl font-normal tracking-tight mb-4">
                You&apos;re on the list
              </h2>
              <p className="text-background/60">
                We&apos;ll keep you updated with the latest products and offers.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs uppercase tracking-[0.2em] text-background/60 mb-6">
                Newsletter
              </p>
              <h2 className="text-2xl lg:text-3xl font-normal tracking-tight mb-4">
                Stay in the Loop
              </h2>
              <p className="text-background/60 mb-10">
                Subscribe for exclusive deals and new arrivals.
              </p>
              
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="flex-1 px-6 py-4 bg-transparent border border-background/20 rounded-full text-background placeholder:text-background/40 focus:outline-none focus:border-background/40 transition-colors"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-8 py-4 bg-background text-foreground text-sm tracking-wide rounded-full hover:opacity-90 transition-opacity disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      Subscribe
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
              
              <p className="text-xs text-background/40 mt-4">
                No spam, unsubscribe anytime.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
