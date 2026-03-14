import { motion } from "framer-motion";
import { ArrowRight, LogIn } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={heroBg}
          alt="Modern gym interior"
          className="h-full w-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-background/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-4xl"
        >
          <span className="mb-6 inline-block rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-medium text-primary">
            Gym Management Advance Software
          </span>

          <h1 className="mb-6 font-display text-4xl font-bold leading-tight sm:text-5xl md:text-6xl lg:text-7xl">
            <span className="text-foreground">Run Your Gym Smarter with</span>
            <br />
            <span className="gradient-text">SoluGrow</span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Members, Payments, Attendance, Growth – All in One Secure Platform.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <button
              onClick={() => navigate("/auth?mode=signup")}
              className="group flex items-center gap-2 rounded-xl bg-primary px-8 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
            >
              Start Free Trial
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>
            <button
              onClick={() => navigate("/auth?mode=login")}
              className="flex items-center gap-2 rounded-xl border border-border bg-secondary/50 px-8 py-3.5 font-semibold text-secondary-foreground hover:bg-secondary transition-colors"
            >
              <LogIn size={16} />
              Login
            </button>
          </div>
        </motion.div>

        {/* Floating dashboard mockup */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mx-auto mt-16 max-w-5xl animate-float"
        >
          <div className="glass glow-box rounded-2xl p-1">
            <div className="rounded-xl bg-card/80 p-6">
              {/* Mock dashboard */}
              <div className="mb-4 flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-destructive/60" />
                <div className="h-3 w-3 rounded-full bg-primary/60" />
                <div className="h-3 w-3 rounded-full bg-primary/40" />
                <span className="ml-3 text-xs text-muted-foreground">
                  SoluGrow Dashboard
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Active Members", value: "—" },
                  { label: "Revenue", value: "—" },
                  { label: "Attendance", value: "—" },
                  { label: "Leads", value: "—" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg bg-secondary/50 p-4"
                  >
                    <p className="text-xs text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-foreground">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
