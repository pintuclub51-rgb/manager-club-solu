import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const leadSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  phone: z.string().trim().max(20).optional(),
  gym_name: z.string().trim().max(100).optional(),
  message: z.string().trim().max(1000).optional(),
});

const ContactSection = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", gym_name: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = leadSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }
    setLoading(true);
    const { error: dbError } = await supabase.from("leads").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      gym_name: parsed.data.gym_name || null,
      message: parsed.data.message || null,
      source: "contact_form",
    });
    setLoading(false);
    if (dbError) {
      setError("Something went wrong. Please try again.");
    } else {
      setSuccess(true);
      setForm({ name: "", email: "", phone: "", gym_name: "", message: "" });
    }
  };

  return (
    <section id="contact" className="relative py-24 md:py-32">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <span className="mb-3 inline-block text-sm font-medium text-primary">Contact</span>
          <h2 className="font-display text-3xl font-bold sm:text-4xl md:text-5xl">Get in Touch</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Ready to transform your gym? Reach out to us.
          </p>
        </motion.div>

        <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col gap-4"
          >
            <div className="glass rounded-2xl p-6 flex items-start gap-4">
              <Mail size={22} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <h4 className="mb-1 font-semibold">Email</h4>
                <a href="mailto:solugrow@gmail.com" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">solugrow@gmail.com</a>
                <a href="mailto:pintuclub51@gmail.com" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">pintuclub51@gmail.com</a>
              </div>
            </div>
            <div className="glass rounded-2xl p-6 flex items-start gap-4">
              <Phone size={22} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <h4 className="mb-1 font-semibold">Phone</h4>
                <a href="tel:+919719408937" className="text-sm text-muted-foreground hover:text-foreground transition-colors">+91 9719408937</a>
              </div>
            </div>
            <div className="glass rounded-2xl p-6 flex items-start gap-4">
              <MapPin size={22} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <h4 className="mb-1 font-semibold">Location</h4>
                <p className="text-sm text-muted-foreground">U.P, India</p>
              </div>
            </div>
          </motion.div>

          {/* Lead Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass rounded-2xl p-6"
          >
            {success ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Send size={28} />
                </div>
                <h3 className="font-display text-xl font-bold">Thank you!</h3>
                <p className="mt-2 text-sm text-muted-foreground">We'll get back to you soon.</p>
                <button onClick={() => setSuccess(false)} className="mt-4 text-sm text-primary hover:underline">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <h3 className="font-display text-lg font-semibold">Send us a message</h3>
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="email"
                  placeholder="Email *"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="text"
                  placeholder="Gym Name"
                  value={form.gym_name}
                  onChange={(e) => setForm({ ...form, gym_name: e.target.value })}
                  className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <textarea
                  placeholder="Message"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={3}
                  className="rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                />
                {error && <p className="text-sm text-destructive">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
