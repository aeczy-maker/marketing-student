import { useState, type FormEvent } from "react";
import Header from "../components/Header";
import type { AuthUser } from "../types/auth.ts";

type Props = {
  onBack: () => void;
  onLogin: (user: AuthUser) => void;
  onRegister: () => void;
};

function isAuthUser(value: unknown): value is AuthUser {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.student_id === "string" &&
    typeof candidate.full_name === "string" &&
    typeof candidate.email === "string" &&
    (candidate.role === "student" || candidate.role === "admin")
  );
}

function LoginPage({ onBack, onLogin, onRegister }: Props) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("กรุณากรอกอีเมลหรือรหัสนักศึกษา และรหัสผ่าน");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }

      if (!isAuthUser(data.user)) {
        setError("ข้อมูลผู้ใช้จากระบบไม่ถูกต้อง");
        return;
      }

      onLogin(data.user);
    } catch {
      setError("ไม่สามารถเชื่อมต่อระบบได้ กรุณาตรวจสอบ Server");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="app">
      <Header onHome={onBack} onLogin={onBack} onRegister={onRegister} />

      <main className="auth-page">
        <section className="auth-card">
          <span className="hero-tag">STUDENT MARKETPLACE</span>
          <h1>เข้าสู่ระบบ</h1>
          <p>เข้าสู่ระบบด้วยอีเมลหรือรหัสนักศึกษา</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="login-identifier">อีเมลหรือรหัสนักศึกษา</label>
            <input
              id="login-identifier"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="login-password">รหัสผ่าน</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />

            {error && <p className="form-error" role="alert">{error}</p>}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
            <button type="button" className="secondary-button" onClick={onRegister}>
              สมัครสมาชิก
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default LoginPage;
