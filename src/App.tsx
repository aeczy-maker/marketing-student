
import { useEffect, useState } from "react";
import "./index.css";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import type { AuthUser } from "./types/auth.ts";

type Page = "home" | "login" | "register";

function getPageFromHash(): Page {
  if (window.location.hash === "#login") return "login";
  if (window.location.hash === "#register") return "register";
  return "home";
}

function App() {
  const [page, setPage] = useState<Page>(getPageFromHash);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    function handleHashChange() {
      setPage(getPageFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    let active = true;

    fetch("http://localhost:5000/api/me", { credentials: "include" })
      .then(async (response) => {
        if (response.status === 401) return;
        if (!response.ok) {
          throw new Error("ไม่สามารถตรวจสอบสถานะการเข้าสู่ระบบได้");
        }

        const data = await response.json();
        if (active && isAuthUser(data.user)) {
          setUser(data.user);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error(error);
          setAuthError("ไม่สามารถเชื่อมต่อระบบยืนยันตัวตนได้");
        }
      });

    return () => {
      active = false;
    };
  }, []);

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

  function openRegister() {
    window.location.hash = "register";
  }

  function openLogin() {
    window.location.hash = "login";
  }

  function openHome() {
    window.location.hash = "";
  }

  async function handleLogin(nextUser: AuthUser) {
    setUser(nextUser);
    setAuthError("");
    openHome();
  }

  async function handleLogout() {
    try {
      const response = await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("ออกจากระบบไม่สำเร็จ");
      }

      setUser(null);
      setAuthError("");
    } catch (error) {
      console.error(error);
      setAuthError("ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  function handleSessionExpired() {
    setUser(null);
    setAuthError("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่");
  }

  if (page === "login") {
    return (
      <LoginPage
        onBack={openHome}
        onLogin={handleLogin}
        onRegister={openRegister}
      />
    );
  }

  if (page === "register") {
    return <RegisterPage onBack={openHome} onLogin={openLogin} />;
  }

  return (
    <>
      {authError && <p className="auth-notice" role="alert">{authError}</p>}
      <HomePage
        onHome={openHome}
        onLogin={openLogin}
        onRegister={openRegister}
        onLogout={handleLogout}
        onSessionExpired={handleSessionExpired}
        user={user}
      />
    </>
  );
}

export default App;
