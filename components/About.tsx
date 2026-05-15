import { Truck, Shield, Headphones, RefreshCw } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On orders above Rs. 999",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    description: "100% protected",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    description: "Dedicated team",
  },
  {
    icon: RefreshCw,
    title: "Easy Returns",
    description: "7-day policy",
  },
];

export default function About() {
  return (
    <section className="py-24 lg:py-32 bg-secondary/50">
      <div className="max-w-6xl mx-auto px-6">
        {/* Features */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-border flex items-center justify-center">
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <h3 className="text-sm font-medium mb-1">{feature.title}</h3>
                <p className="text-xs text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
