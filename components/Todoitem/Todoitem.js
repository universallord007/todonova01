"use client";

import { motion } from "framer-motion";
import { Trash2, Pencil, Check } from "lucide-react";
import { useState, useEffect } from "react";
import Confetti from "react-confetti";

export default function TodoItem({ task, toggleTask, deleteTask, editTask }) {
  const [completed, setCompleted] = useState(task.completed);
  const [celebrate, setCelebrate] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [editing, setEditing] = useState(false);
  const [newText, setNewText] = useState(task.text);

  // set window size for confetti
  useEffect(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });
  }, []);

  const handleToggle = () => {
    toggleTask(task.id);
    setCompleted(!completed);
    if (!completed) setCelebrate(true); // trigger confetti only when marking complete
  };

  useEffect(() => {
    if (celebrate) {
      const timer = setTimeout(() => setCelebrate(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [celebrate]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.03 }}
      className={`relative flex justify-between items-center p-5 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300
      ${completed ? "bg-green-500/20 border-green-400/40" : "bg-white/10 border-white/20"}`}
    >
      {/* Confetti on completion */}
      {celebrate && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          numberOfPieces={250}
          recycle={false}
          gravity={0.3}
          colors={["#ff0", "#ff69b4", "#00ffff", "#8a2be2", "#00ff00"]}
          initialVelocityX={{ min: -15, max: 15 }}
          initialVelocityY={{ min: -15, max: -30 }}
        />
      )}

      {/* ✅ FIXED SCALE ANIMATION */}
      <motion.div
        animate={{ scale: completed ? [1, 1.1, 1] : 1 }}  // multiple keyframes
        transition={{ duration: 0.4, type: "tween" }}      // use tween for multiple keyframes
        className="flex items-center gap-4"
      >
        <input
          type="checkbox"
          checked={completed}
          onChange={handleToggle}
          className="w-6 h-6 cursor-pointer accent-purple-500"
        />
        {editing ? (
          <input
            className="bg-transparent border-b border-gray-500 focus:outline-none text-white text-lg"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
          />
        ) : (
          <p className={`text-lg ${completed ? "line-through text-gray-400" : "text-white"}`}>
            {task.text}
          </p>
        )}
      </motion.div>

      <div className="flex items-center gap-4">
        {editing ? (
          <button
            onClick={() => {
              editTask(task.id, newText);
              setEditing(false);
            }}
            className="text-green-400 hover:text-green-300 transition"
          >
            <Check size={22} />
          </button>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-blue-400 hover:text-blue-300 transition"
          >
            <Pencil size={22} />
          </button>
        )}
        <button
          onClick={() => deleteTask(task.id)}
          className="text-red-400 hover:text-red-300 transition"
        >
          <Trash2 size={22} />
        </button>
      </div>
    </motion.div>
  );
}
