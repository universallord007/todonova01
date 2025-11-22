"use client";
import { motion } from "framer-motion";

export default function Navbar() {
  return (
    <nav className="w-full py-6 bg-black/40 backdrop-blur-lg border-b border-white/10 relative z-20">
      <motion.h1
        className="text-center text-4xl font-extrabold tracking-widest text-white drop-shadow-lg"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
      >
        TodoNova
      </motion.h1>

      <motion.p
        className="text-center text-sm text-gray-300 mt-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
      >
        Tasks that shine brighter
      </motion.p>
    </nav>
  );
}
