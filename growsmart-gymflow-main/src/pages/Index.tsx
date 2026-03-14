import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FeaturesSection from "@/components/FeaturesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import TrustSection from "@/components/TrustSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import SalesChatWidget from "@/components/SalesChatWidget";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Index = () => {
  const { landingPage, features, loading } = useSiteSettings();

  // Default to showing everything while loading
  const showFeatures = loading || landingPage?.show_features !== false;
  const showPricing = loading || landingPage?.show_pricing !== false;
  const showTestimonials = loading || landingPage?.show_testimonials !== false;
  const showContact = loading || landingPage?.show_contact !== false;
  const showSalesChat = loading || features?.sales_chat !== false;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <HeroSection />
      {showFeatures && <FeaturesSection />}
      {showPricing && <HowItWorksSection />}
      {showTestimonials && <TrustSection />}
      {showContact && <ContactSection />}
      <Footer />
      {showSalesChat && <SalesChatWidget />}
    </main>
  );
};

export default Index;
