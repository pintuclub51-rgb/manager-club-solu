import { motion } from "framer-motion";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Basic",
    price: "₹999",
    period: "/month",
    features: [
      "Member Management",
      "Attendance Tracking",
      "Plans & Subscriptions",
      "Payments & Invoicing",
      "Basic Reports",
    ],
  },
  {
    name: "Pro",
    price: "₹1,999",
    period: "/month",
    highlight: true,
    features: [
      "Everything in Basic",
      "Staff & Trainer Management",
      "Automated Reminders",
      "Lead Management",
      "Workout & Diet Plans",
      "Class Scheduling",
      "Advanced Analytics",
    ],
  },
  {
    name: "Elite",
    price: "₹2,999",
    period: "/month",
    features: [
      "Everything in Pro",
      "AI Gym Assistant (Owner)",
      "AI Fitness Coach (Member)",
      "AI Support Bot",
      "Multi-Gym (Multi-Tenant)",
      "Offers & Campaigns",
      "Priority Support",
    ],
  },
];

const PricingSection = () => (
  <section id="pricing" className="relative py-24 md:py-32">
    <div className="container mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16 text-center"
      >
        <span className="mb-3 inline-block text-sm font-medium text-primary">
          Pricing
        </span>
        <h2 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
          Simple, Transparent Pricing
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
          Choose the plan that fits your gym's needs.
        </p>
      </motion.div>

      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className={`glass rounded-2xl p-8 transition-all duration-300 ${
              plan.highlight
                ? "border-primary/40 glow-box ring-1 ring-primary/20"
                : ""
            }`}
          >
            <h3 className="mb-2 font-display text-xl font-semibold">
              {plan.name}
            </h3>
            <div className="mb-6">
              <span className="font-display text-4xl font-bold text-primary">
                {plan.price}
              </span>
              <span className="text-sm text-muted-foreground">
                {plan.period}
              </span>
            </div>
            <ul className="mb-8 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check
                    size={16}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
            <a
              href="#contact"
              className={`block w-full rounded-xl py-3 text-center text-sm font-semibold transition-all ${
                plan.highlight
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40"
                  : "border border-border bg-secondary/50 text-secondary-foreground hover:bg-secondary"
              }`}
            >
              Get Started
            </a>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default PricingSection;
