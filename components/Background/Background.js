"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Background() {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 80 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 4 + 1,
      delay: Math.random() * 5,
      color: `rgba(${Math.floor(100 + Math.random()*155)}, 50, ${Math.floor(200 + Math.random()*55)}, 0.2)`,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{ width: p.size, height: p.size, left: p.x, top: p.y, backgroundColor: p.color }}
          animate={{ y: [p.y, p.y + 50, p.y], x: [p.x, p.x + 30, p.x], opacity: [0.2, 0.6, 0.2] }}
          transition={{ repeat: Infinity, duration: 10 + p.delay, ease: "easeInOut" }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-br from-black/90 via-gray-900/80 to-black/95 animate-gradient-x"></div>
    </div>
  );
}
