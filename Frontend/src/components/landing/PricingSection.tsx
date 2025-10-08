"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Perfect for trying out our services",
    features: [
      "10 conversions per day",
      "Basic voices",
      "Standard quality",
      "All conversion types",
      "Community support",
    ],
    cta: "Start Free",
    ctaVariant: "outline" as const,
    popular: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Best for professionals and creators",
    features: [
      "Unlimited conversions",
      "Custom voice cloning",
      "HD quality",
      "All features",
      "Priority support",
      "API access",
    ],
    cta: "Sign Up",
    ctaVariant: "default" as const,
    popular: true,
  },
  {
    name: "Business",
    price: "$99",
    period: "/month",
    description: "For businesses using phone services",
    features: [
      "Everything in Pro",
      "AI Phone Calling 📞",
      "Appointment Scheduling",
      "AI Receptionist",
      "100 call minutes included",
      "Custom agents",
      "$0.15/min after",
    ],
    cta: "Get Started",
    ctaVariant: "default" as const,
    popular: false,
    badge: "NEW",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For teams and large organizations",
    features: [
      "Everything in Business",
      "Unlimited calling",
      "Custom AI models",
      "SLA guarantee",
      "Dedicated account manager",
      "Custom integrations",
    ],
    cta: "Contact Sales",
    ctaVariant: "outline" as const,
    popular: false,
  },
];

export function PricingSection() {
  const router = useRouter();

  return (
    <div>
      <div className="mb-8 text-center">
        <h2 className="mb-2 text-3xl font-bold">Simple, Transparent Pricing</h2>
        <p className="text-muted-foreground">
          Choose the plan that's right for you
        </p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan, index) => (
          <Card
            key={index}
            className={`relative ${
              plan.popular
                ? "border-primary shadow-lg"
                : "border-muted"
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Most Popular
                </span>
              </div>
            )}
            {(plan as any).badge && !plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-green-500 px-3 py-1 text-xs font-medium text-white">
                  {(plan as any).badge}
                </span>
              </div>
            )}
            
            <CardHeader>
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>
            
            <CardContent>
              <ul className="mb-6 space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-2">
                    <Check className="h-5 w-5 flex-shrink-0 text-primary" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button
                variant={plan.ctaVariant}
                className="w-full"
                onClick={() => {
                  if (plan.name === "Free") {
                    router.push("/services/text-to-speech");
                  } else if (plan.name === "Pro" || plan.name === "Business") {
                    router.push("/signup");
                  } else {
                    router.push("/support");
                  }
                }}
              >
                {plan.cta}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

