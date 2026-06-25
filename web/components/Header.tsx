"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-center mb-2"
    >
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 mb-5">
        <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
        <span className="text-xs font-medium text-indigo-200/80 tracking-wide">
          Powered by Gemini Vision
        </span>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3">
        <span className="gradient-text">Weidert AI</span>{" "}
        <span className="text-white">File Renamer</span>
      </h1>

      <p className="text-base sm:text-lg text-white/45 max-w-xl mx-auto leading-relaxed">
        Drop your images, let AI name them intelligently, tweak anything you want, then download.
      </p>
    </motion.header>
  );
}
