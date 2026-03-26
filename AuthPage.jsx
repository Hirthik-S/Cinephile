import { useState } from "react";

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const users = JSON.parse(localStorage.getItem("cinelist_users") || "{}");

    if (mode === "register") {
      if (!form.username || !form.email || !form.password) {
        setError("All fields required.");
        triggerShake();
        return;
      }
      if (users[form.email]) {
        setError("Account already exists.");
        triggerShake();
        return;
      }
      users[form.email] = { username: form.username, email: form.email, password: form.password };
      localStorage.setItem("cinelist_users", JSON.stringify(users));
      onLogin({ username: form.username, email: form.email });
    } else {
      if (!form.email || !form.password) {
        setError("Email and password required.");
        triggerShake();
        return;
      }
      const u = users[form.email];
      if (!u || u.password !== form.password) {
        setError("Invalid credentials.");
        triggerShake();
        return;
      }
      onLogin({ username: u.username, email: u.email });
    }
  };

  return (
    <div className="auth-bg">
      <div className="auth-overlay" />
      <div className="auth-container">
        <div className="auth-brand">
          <span className="brand-icon">🎬</span>
          <h1 className="brand-name">CineList</h1>
          <p className="brand-tagline">Your personal film universe</p>
        </div>

        <div className={`auth-card ${shake ? "shake" : ""}`}>
          <div className="auth-tabs">
            <button
              className={`tab-btn ${mode === "login" ? "active" : ""}`}
              onClick={() => { setMode("login"); setError(""); }}
            >
              Sign In
            </button>
            <button
              className={`tab-btn ${mode === "register" ? "active" : ""}`}
              onClick={() => { setMode("register"); setError(""); }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "register" && (
              <div className="field-group">
                <label>Username</label>
                <input
                  type="text"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                />
              </div>
            )}
            <div className="field-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit">
              {mode === "login" ? "Enter the cinema →" : "Create account →"}
            </button>
          </form>

          <p className="auth-switch">
            {mode === "login" ? "New here?" : "Already a member?"}{" "}
            <span onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
              {mode === "login" ? "Create account" : "Sign in"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
