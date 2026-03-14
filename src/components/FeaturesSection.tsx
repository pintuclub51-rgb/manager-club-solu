import { motion } from "framer-motion";
import {
  Users,
  ScanLine,
  Dumbbell,
  TrendingUp,
  Building2,
} from "lucide-react";

const features = [
  { icon: Users, title: "Member Management", desc: "Centralized member profiles, registrations, and renewals." },
  { icon: ScanLine, title: "Attendance & Payments", desc: "Automated check-ins, fee tracking, and invoicing." },
  { icon: Dumbbell, title: "Workout & Diet Plans", desc: "Create and assign personalized workout routines and diets." },
  { icon: TrendingUp, title: "CRM & Growth Analytics", desc: "Track leads, campaigns, and data-driven growth insights." },
  { icon: Building2, title: "Secure Multi-Tenant SaaS", desc: "Manage multiple gym branches with data isolation per gym." },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const FeaturesSection = () => (
  <section id="features" className="relative py-24 md:py-32">
    <div className="container mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16 text-center"
      >
        <span className="mb-3 inline-block text-sm font-medium text-primary">
          Features
        </span>
        <h2 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
          Everything You Need to Run Your Gym
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          A comprehensive suite of tools built for modern gym operations.
        </p>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {features.map((f) => (
          <motion.div
            key={f.title}
            variants={item}
            className="glass glass-hover group rounded-2xl p-6 transition-all duration-300"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
              <f.icon size={24} />
            </div>
            <h3 className="mb-2 font-display text-lg font-semibold text-foreground">
              {f.title}
            </h3>
            <p className="text-sm text-muted-foreground">{f.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  </section>
);

export default FeaturesSection;
