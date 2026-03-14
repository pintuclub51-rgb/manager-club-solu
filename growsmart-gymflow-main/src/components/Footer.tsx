import { Mail, MapPin } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border py-10">
    <div className="container mx-auto px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="font-display text-lg font-bold text-primary">SoluGrow</p>
        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          <a href="mailto:solugrow@gmail.com" className="flex items-center gap-1.5 hover:text-foreground transition-colors">
            <Mail size={14} /> solugrow@gmail.com
          </a>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} /> U.P, India
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} SoluGrow. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
