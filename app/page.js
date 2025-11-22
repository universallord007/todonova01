"use client";

import Navbar from "@/components/Navbar/Navbar";
import TodoList from "@/components/Todolist/Todolist";
import TodoInput from "@/components/Todoinput/Todoinput";
import Footer from "@/components/Footer/Footer";
import useLocalStorage from "@/hooks/useLocalStorage";
import Background from "@/components/Background/Background";

export default function Home() {
  const [tasks, setTasks] = useLocalStorage("tasks", []);

  const addTask = (text) => {
    const newTask = { id: Date.now(), text, completed: false };
    setTasks([...tasks, newTask]);
  };

  const toggleTask = (id) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const editTask = (id, updatedText) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, text: updatedText } : t)));
  };

  return (
    <div className="relative min-h-screen flex flex-col text-white overflow-hidden">
      <Background />
      <Navbar />
      <div className="relative z-10 max-w-xl mx-auto w-full mt-10 p-4 flex-1">
        <TodoInput addTask={addTask} />
        <TodoList
          tasks={tasks}
          toggleTask={toggleTask}
          deleteTask={deleteTask}
          editTask={editTask}
        />
      </div>
      <Footer />
    </div>
  );
}
