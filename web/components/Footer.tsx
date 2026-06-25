import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="text-center py-10 mt-8 border-t border-white/[0.05]">
      <div className="inline-flex items-center gap-2 text-xs text-white/30 mb-3">
        <Shield className="w-3.5 h-3.5" />
        <span>Your files stay in your browser — nothing is stored on our servers</span>
      </div>
      <p className="text-xs text-white/20">
        Weidert AI File Renamer · Gemini API usage may incur charges per your Google billing
      </p>
    </footer>
  );
}
