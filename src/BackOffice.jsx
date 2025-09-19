// BackOffice.jsx
import React, { useState, useEffect } from "react";
import { collection, collectionGroup, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export default function BackOffice() {
  const [isLogged, setIsLogged] = useState(false);
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [form, setForm] = useState({ userId: "", password: "" });

  const login = () => {
    if (form.userId === "admin" && form.password === "1234") {
      setIsLogged(true);
    } else {
      alert("Invalid credentials");
    }
  };

  const formatDate = (val) => {
    if (!val) return "—";
    try {
      if (typeof val.toDate === "function") return val.toDate().toLocaleString();
      return String(val);
    } catch {
      return "—";
    }
  };

  useEffect(() => {
    if (!isLogged) return;

    // Fetch Users
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => {
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    // Fetch all lists
    const unsubLists = onSnapshot(collectionGroup(db, "lists"), (snap) => {
      setLists(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdByEmail: d.data().createdByEmail || "—", // <--- Ensure email is displayed
        }))
      );
    });

    // Fetch all tasks
    const unsubTasks = onSnapshot(collectionGroup(db, "tasks"), (snap) => {
      setTasks(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          createdByEmail: d.data().createdByEmail || "—",
        }))
      );
    });

    return () => {
      unsubUsers();
      unsubLists();
      unsubTasks();
    };
  }, [isLogged]);

  if (!isLogged) {
    return (
      <div className="container py-5">
        <div className="card shadow-sm p-4 col-md-4 mx-auto">
          <h3 className="mb-3">Back Office Login</h3>
          <input
            className="form-control mb-2"
            placeholder="User ID"
            value={form.userId}
            onChange={(e) => setForm({ ...form, userId: e.target.value })}
          />
          <input
            className="form-control mb-2"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn btn-primary w-100" onClick={login}>
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold">Back Office Panel</h2>

      <div className="btn-group my-3">
        <button
          className={`btn ${tab === "users" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setTab("users")}
        >
          Users
        </button>
        <button
          className={`btn ${tab === "lists" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setTab("lists")}
        >
          Task Lists
        </button>
        <button
          className={`btn ${tab === "tasks" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => setTab("tasks")}
        >
          Tasks
        </button>
      </div>

      {/* Users Table */}
      {tab === "users" && (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Email</th>
              <th>Password</th>
              <th>Signup Time</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, index) => (
              <tr key={`user-${u.id}-${index}`}>
                <td>{u.email || "—"}</td>
                <td>{u.password || "—"}</td>
                <td>{formatDate(u.signupTime)}</td>
                <td>{u.ip || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Lists Table */}
      {tab === "lists" && (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Title</th>
              <th>Created By (Email)</th>
              <th>No of Tasks</th>
              <th>Created At</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {lists.map((l, index) => (
              <tr key={`list-${l.id}-${index}`}>
                <td>{l.name || "—"}</td>
                <td>{l.createdByEmail || "—"}</td>
                <td>{tasks.filter((t) => t.listId === l.id).length}</td>
                <td>{formatDate(l.createdAt)}</td>
                <td>{formatDate(l.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Tasks Table */}
      {tab === "tasks" && (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>List Title</th>
              <th>Created By (Email)</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t, index) => {
              const list = lists.find((l) => l.id === t.listId);
              return (
                <tr key={`task-${t.id}-${index}`}>
                  <td>{t.title || "—"}</td>
                  <td>{t.desc || t.description || "—"}</td>
                  <td>{list?.name || "—"}</td>
                  <td>{t.createdByEmail || "—"}</td>
                  <td>{formatDate(t.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
