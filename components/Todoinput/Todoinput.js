"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Zap } from "lucide-react";

export default function TodoInput({ addTask }) {
  const [text, setText] = useState("");
  const [warning, setWarning] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAdd = () => {
    if (!text.trim()) {
      setWarning(true);
      setTimeout(() => setWarning(false), 2000);
      return;
    }
    addTask(text.trim());
    setText("");
    setSuggestion(null);
  };

  const handleAISuggest = async () => {
    if (!text.trim()) return handleAdd();
    setLoading(true); setErrorMsg(""); setSuggestion(null);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: text.trim(), userContext: { name: null } }),
      });
      const raw = await res.text();
      let data;
      try { data = JSON.parse(raw); } catch { data = { title: text, subtasks: [] }; }

      setSuggestion({
        title: data?.title || text,
        subtasks: data?.subtasks || [],
        estimate: data?.estimate || "",
        priority: data?.priority || "Medium",
        suggestions: data?.suggestions || [],
        aiMessage: data?.aiMessage || "",
        alternatives: data?.alternatives || [],
        confidence: data?.confidence ?? null
      });
    } catch (err) { setErrorMsg(err.message || "AI request failed"); }
    finally { setLoading(false); }
  };

  const addTitleAsTask = () => { if (!suggestion?.title) return; addTask(suggestion.title); setSuggestion(null); setText(""); };
  const addSubtaskAsTask = (st) => { addTask(st); };

  return (
    <motion.div className="flex flex-col gap-3">
      {warning && <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="text-red-400 text-sm font-semibold animate-pulse">Please enter a task!</motion.div>}
      {errorMsg && <div className="text-yellow-300 text-sm font-medium">{errorMsg}</div>}

      <div className="flex w-full items-center gap-3 bg-white/5 border border-white/10 p-5 rounded-2xl shadow-2xl backdrop-blur-2xl">
        <input
          type="text"
          value={text}
          onChange={(e)=>setText(e.target.value)}
          className="w-full bg-transparent focus:outline-none text-white placeholder-gray-500 text-lg"
          placeholder="Add a new task..."
          onKeyDown={(e)=>{ if(e.key==="Enter") handleAdd(); }}
        />
        <motion.button onClick={handleAdd} whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }} className="p-3 rounded-xl bg-[#1f1f1f] text-purple-400 shadow-md hover:shadow-xl transition-all">
          <Plus size={22} />
        </motion.button>
        <motion.button onClick={handleAISuggest} whileHover={{ scale:1.05 }} whileTap={{ scale:0.95 }} className="p-3 rounded-xl bg-[#1f1f1f] text-green-400 shadow-md hover:shadow-xl transition-all">
          {loading ? "..." : <Zap size={22} />}
        </motion.button>
      </div>

      {suggestion && (
        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ type: "spring", stiffness: 120, damping: 20 }} className="bg-white/6 border border-white/10 p-4 rounded-xl text-white shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{suggestion.title}</h3>
              {suggestion.aiMessage && <p className="text-sm text-gray-300 mt-1">{suggestion.aiMessage}</p>}
              <div className="mt-3 text-sm text-gray-300 space-y-2">
                {suggestion.estimate && <div><strong>Estimate:</strong> {suggestion.estimate}</div>}
                {suggestion.priority && <div><strong>Priority:</strong> {suggestion.priority}</div>}
                {suggestion.confidence !== null && <div><strong>Confidence:</strong> {Math.round((suggestion.confidence||0)*100)}%</div>}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button onClick={addTitleAsTask} className="bg-blue-600 px-3 py-1 rounded-md text-sm font-semibold">Add Title</button>
              <button onClick={()=>setText(suggestion.title)} className="bg-gray-700 px-3 py-1 rounded-md text-sm">Edit</button>
            </div>
          </div>

          {suggestion.subtasks?.length > 0 && (
            <div className="mt-4">
              <div className="text-sm text-gray-300 font-semibold mb-2">Subtasks</div>
              <div className="flex flex-col gap-2">
                {suggestion.subtasks.map((st,i)=>(
                  <div key={i} className="flex items-center justify-between gap-3 bg-white/3 rounded-md p-2">
                    <div className="text-sm">{st}</div>
                    <button onClick={()=>addSubtaskAsTask(st)} className="text-sm bg-green-600 px-2 py-1 rounded-md">Add</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
