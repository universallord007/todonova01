"use client";
import TodoItem from "../Todoitem/Todoitem";
import { motion } from "framer-motion";

export default function TodoList({ tasks=[], toggleTask, deleteTask, editTask }) {
  if(!tasks || tasks.length===0) return <p className="text-center text-gray-400 mt-10 text-lg">No tasks yet...</p>;

  return (
    <motion.div
      className="mt-6 flex flex-col gap-4"
      initial="hidden"
      animate="show"
      variants={{ hidden:{}, show:{ transition:{ staggerChildren:0.1 }}}}
    >
      {tasks.map(task=>(
        <TodoItem key={task.id} task={task} toggleTask={toggleTask} deleteTask={deleteTask} editTask={editTask} />
      ))}
    </motion.div>
  );
}
