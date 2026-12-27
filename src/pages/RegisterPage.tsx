import { useState, type FormEvent } from "react";
import Header from "../components/Header";

type Props = {
  onBack: () => void;
  onLogin: () => void;
};

function RegisterPage({ onBack, onLogin }: Props) {
  const [studentId, setStudentId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const trimmedStudentId = studentId.trim();
    const trimmedFullName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedStudentId || !trimmedFullName || !trimmedEmail || !password) {
      setError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }

    if (trimmedStudentId.length > 20) {
      setError("รหัสนักศึกษาต้องไม่เกิน 20 ตัวอักษร");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("รูปแบบอีเมลไม่ถูกต้อง");
      return;
    }

    if (password.length < 8) {
      setError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");
      return;
    }

    if (password !== confirmPassword) {
      setError("รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_id: trimmedStudentId,
          full_name: trimmedFullName,
          email: trimmedEmail,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "ไม่สามารถสมัครสมาชิกได้");
        return;
      }

      setSuccess(data.message);
      setStudentId("");
      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("ไม่สามารถเชื่อมต่อระบบได้ กรุณาตรวจสอบ Server");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="app">
      <Header onHome={onBack} onLogin={onLogin} onRegister={onBack} />

      <main className="auth-page">
        <section className="auth-card">
          <span className="hero-tag">STUDENT MARKETPLACE</span>
          <h1>สมัครสมาชิก</h1>
          <p>กรอกข้อมูลเพื่อสร้างบัญชีผู้ใช้งาน</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="student-id">รหัสนักศึกษา</label>
            <input
              id="student-id"
              value={studentId}
              onChange={(event) => setStudentId(event.target.value)}
              placeholder="เช่น 65010001"
              maxLength={20}
              required
            />

            <label htmlFor="full-name">ชื่อ-นามสกุล</label>
            <input
              id="full-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="ชื่อ-นามสกุล"
              maxLength={150}
              required
            />

            <label htmlFor="email">อีเมล</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="student@example.com"
              maxLength={255}
              required
            />

            <label htmlFor="password">รหัสผ่าน</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="อย่างน้อย 8 ตัวอักษร"
              minLength={8}
              required
            />

            <label htmlFor="confirm-password">ยืนยันรหัสผ่าน</label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              minLength={8}
              required
            />

            {error && <p className="form-error" role="alert">{error}</p>}
            {success && <p className="form-success" role="status">{success}</p>}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
            </button>
            <button type="button" className="secondary-button" onClick={onBack}>
              กลับหน้าแรก
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default RegisterPage;
