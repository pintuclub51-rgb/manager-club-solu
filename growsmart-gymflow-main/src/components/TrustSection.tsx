import { motion } from "framer-motion";
import { ShieldCheck, Lock, FileCheck } from "lucide-react";

const items = [
  {
    icon: ShieldCheck,
    title: "Security-First Architecture",
    desc: "Enterprise-grade encryption and role-based access control protect your data at every layer.",
  },
  {
    icon: Lock,
    title: "Data Isolation Per Gym",
    desc: "Multi-tenant architecture ensures each gym's data is completely isolated and private.",
  },
  {
    icon: FileCheck,
    title: "GDPR-Ready Privacy",
    desc: "Built with privacy compliance in mind. Your members' data is handled responsibly.",
  },
];

const TrustSection = () => (
  <section id="trust" className="relative py-24 md:py-32">
    <div className="container mx-auto px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16 text-center"
      >
        <span className="mb-3 inline-block text-sm font-medium text-primary">
          Trust & Compliance
        </span>
        <h2 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">
          Your Data, Fully Protected
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          We take security seriously so you can focus on growing your gym.
        </p>
      </motion.div>

      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
        {items.map((item, i) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="glass glass-hover rounded-2xl p-8 text-center"
          >
            <div className="mb-6 flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <item.icon size={26} />
              </div>
            </div>
            <h3 className="mb-3 font-display text-lg font-semibold">
              {item.title}
            </h3>
            <p className="text-sm text-muted-foreground">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustSection;
