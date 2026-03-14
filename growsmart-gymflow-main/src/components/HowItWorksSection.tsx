import { motion } from "framer-motion";
import { UserPlus, Building, ScanLine, Rocket } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Create Your Gym Account",
    desc: "Sign up in seconds and get instant access to the platform.",
  },
  {
    icon: Building,
    title: "Add Members & Staff",
    desc: "Onboard your team, trainers, and members with ease.",
  },
  {
    icon: ScanLine,
    title: "Track Attendance & Revenue",
    desc: "Mark attendance, manage fees, and monitor cash flow.",
  },
  {
    icon: Rocket,
    title: "Grow with Insights",
    desc: "Use AI analytics to make data-driven growth decisions.",
  },
];

const HowItWorksSection = () => (
  <section id="how-it-works" className="relative py-24 md:py-32">
    <div className="container mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16 text-center"
      >
        <span className="mb-3 inline-block text-sm font-medium text-primary">
          How It Works
        </span>
        <h2 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
          Get Started in 4 Simple Steps
        </h2>
      </motion.div>

      <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, duration: 0.5 }}
            className="glass rounded-2xl p-8 text-center"
          >
            <div className="mb-6 flex justify-center">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <s.icon size={28} />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
              </div>
            </div>
            <h3 className="mb-3 font-display text-xl font-semibold">
              {s.title}
            </h3>
            <p className="text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorksSection;
