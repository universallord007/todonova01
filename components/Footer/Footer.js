"use client";
import { motion } from "framer-motion";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className="text-center py-6 text-gray-400 opacity-60 hover:opacity-100 transition-all duration-500 backdrop-blur-lg bg-black/20 border-t border-white/10 shadow-inner rounded-t-xl z-20"
    >
      <p className="text-sm tracking-wide">© 2025 Todo AI App | Made with ❤️ and AI by Dipankar</p>
    </motion.footer>
  );
}
