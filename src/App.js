import { useState, useEffect } from "react";
import "./App.css";
import tasksData from "./data";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("To-Do");
  const [historyTask, setHistoryTask] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("tasks");
    setTasks(
      data
        ? JSON.parse(data)
        : tasksData.map(t => ({ ...t, history: [`Created → ${t.status}`] }))
    );
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!title.trim()) return;
    setTasks([
      ...tasks,
      { id: Date.now(), title, status, history: [`Created → ${status}`] }
    ]);
    setTitle("");
  };

  const deleteTask = id =>
    window.confirm("Delete task?")
      && setTasks(tasks.filter(t => t.id !== id));

  const onDrop = (e, newStatus) => {
    const id = Number(e.dataTransfer.getData("taskId"));
    setTasks(tasks.map(t =>
      t.id === id && t.status !== newStatus
        ? { ...t, status: newStatus, history: [...t.history, `Moved → ${newStatus}`] }
        : t
    ));
  };

  return (
    <div className="app">
      <h2>Task Manager</h2>

      <div className="add-task">
        <input value={title} onChange={e => setTitle(e.target.value)} />
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option>To-Do</option>
          <option>In-Progress</option>
          <option>Completed</option>
        </select>
        <button onClick={addTask}>Add</button>
      </div>

      <div className="boards">
        {["To-Do", "In-Progress", "Completed"].map(board => (
          <div
            key={board}
            className="board"
            onDragOver={e => e.preventDefault()}
            onDrop={e => onDrop(e, board)}
          >
            <h3>{board}</h3>

            {tasks.filter(t => t.status === board).map(t => (
              <div
                key={t.id}
                className="task"
                draggable
                onDragStart={e => e.dataTransfer.setData("taskId", t.id)}
              >
                <span onClick={() => setHistoryTask(t)}>{t.title}</span>
                <button onClick={() => deleteTask(t.id)}>🗑️</button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {historyTask && (
        <div className="history-modal">
          <div className="history-box">
            <h3>{historyTask.title}</h3>
            <ul>{historyTask.history.map((h, i) => <li key={i}>{h}</li>)}</ul>
            <button onClick={() => setHistoryTask(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
