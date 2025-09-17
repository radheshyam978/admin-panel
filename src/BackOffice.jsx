// src/BackOffice.jsx
import React, { useState, useEffect } from "react";
import { collectionGroup, collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export default function BackOffice() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({ userId: "", password: "" });
  const [error, setError] = useState(null);

  // Helper: dedupe array of objects by 'id'
  const dedupeById = (arr) => {
    return Array.from(new Map(arr.map((it) => [it.id, it])).values());
  };

  // Firestore subscriptions (only if logged in)
  useEffect(() => {
    if (!isLoggedIn) {
      setUsers([]);
      setLists([]);
      setTasks([]);
      return;
    }

    const unsubUsers = onSnapshot(
      collection(db, "users"),
      (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.ref.path,
          shortId: d.id,
          ...d.data(),
        }));
        setUsers(dedupeById(data));
      },
      (err) => setError(err.message || String(err))
    );

    const unsubLists = onSnapshot(
      collectionGroup(db, "lists"),
      (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.ref.path,
          shortId: d.id,
          parentPath: d.ref.parent.parent
            ? d.ref.parent.parent.path
            : null,
          ...d.data(),
        }));
        setLists(dedupeById(data));
      },
      (err) => setError(err.message || String(err))
    );

    const unsubTasks = onSnapshot(
      collectionGroup(db, "tasks"),
      (snap) => {
        const data = snap.docs.map((d) => ({
          id: d.ref.path,
          shortId: d.id,
          parentPath: d.ref.parent ? d.ref.parent.path : null,
          ...d.data(),
        }));
        setTasks(dedupeById(data));
      },
      (err) => setError(err.message || String(err))
    );

    return () => {
      unsubUsers();
      unsubLists();
      unsubTasks();
    };
  }, [isLoggedIn]);

  // Hardcoded login
  const login = () => {
    if (form.userId === "admin" && form.password === "1234") {
      setIsLoggedIn(true);
      setError(null);
    } else {
      setError("Invalid login credentials!");
    }
  };

  const logout = () => {
    setIsLoggedIn(false);
    setForm({ userId: "", password: "" });
  };

  // Render login page
  if (!isLoggedIn) {
    return (
      <div className="container py-5">
        <div className="card shadow-sm p-4 col-md-4 mx-auto">
          <h3 className="mb-3">Admin Login</h3>
          {error && <div className="alert alert-danger">{error}</div>}
          <input
            className="form-control mb-2"
            placeholder="Login ID"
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

  // Admin Panel
  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center">
        <h2 className="fw-bold">Admin Panel</h2>
        <button className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </div>

      <div className="btn-group my-3">
        <button
          className={`btn btn-outline-primary ${tab === "users" ? "active" : ""}`}
          onClick={() => setTab("users")}
        >
          Users
        </button>
        <button
          className={`btn btn-outline-primary ${tab === "lists" ? "active" : ""}`}
          onClick={() => setTab("lists")}
        >
          Task Lists
        </button>
        <button
          className={`btn btn-outline-primary ${tab === "tasks" ? "active" : ""}`}
          onClick={() => setTab("tasks")}
        >
          Tasks
        </button>
      </div>

      {error && <div className="alert alert-warning">Error: {error}</div>}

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
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email}</td>
                <td>{u.password}</td>
                <td>{u.signupTime?.toDate?.().toLocaleString()}</td>
                <td>{u.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === "lists" && (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Title</th>
              <th>Created By</th>
              <th>No of Tasks</th>
              <th>Created At</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {lists.map((l) => (
              <tr key={l.id}>
                <td>{l.name}</td>
                <td>{l.createdBy}</td>
                <td>{l.noOfTasks}</td>
                <td>{l.createdAt?.toDate?.().toLocaleString()}</td>
                <td>{l.updatedAt?.toDate?.().toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === "tasks" && (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>List Title</th>
              <th>Created By</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id}>
                <td>{t.title}</td>
                <td>{t.description}</td>
                <td>{t.listTitle}</td>
                <td>{t.createdBy}</td>
                <td>{t.createdAt?.toDate?.().toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
