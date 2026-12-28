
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

function App() {
  const [page, setPage] = useState<Page>(getPageFromHash);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authError, setAuthError] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  // ตรวจสอบ Session เมื่อเปิดเว็บไซต์
  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/me",
          { credentials: "include" }
        );

        if (response.status === 401) {
          if (active) setUser(null);
          return;
        }

        if (!response.ok) {
          throw new Error("ไม่สามารถตรวจสอบสถานะการเข้าสู่ระบบได้");
        }

        const data = await response.json();

        if (!isAuthUser(data.user)) {
          throw new Error("ข้อมูลสมาชิกไม่ถูกต้อง");
        }

        if (active) {
          setUser(data.user);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setAuthError("ไม่สามารถเชื่อมต่อระบบยืนยันตัวตนได้");
        }
      } finally {
        if (active) {
          setAuthChecked(true);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  // ตรวจสอบการเปลี่ยนหน้า
  useEffect(() => {
    function handleHashChange() {
      setPage(getPageFromHash());
    }

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // ป้องกันการเข้าหน้าแพลตฟอร์มโดยไม่ได้ Login
  useEffect(() => {
    if (!authChecked) return;

    if (!user && page === "home") {
      window.location.hash = "login";
      setPage("login");
    }
  }, [authChecked, user, page]);

  function openRegister() {
    window.location.hash = "register";
    setPage("register");
  }

  function openLogin() {
    window.location.hash = "login";
    setPage("login");
  }

  function openHome() {
    if (!user) {
      openLogin();
      return;
    }

    window.location.hash = "";
    setPage("home");
  }

  function handleLogin(nextUser: AuthUser) {
    setUser(nextUser);
    setAuthError("");
    openHome();
  }

  async function handleLogout() {
    try {
      const response = await fetch(
        "http://localhost:5000/api/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("ออกจากระบบไม่สำเร็จ");
      }

      setUser(null);
      setAuthError("");
      openLogin();
    } catch (error) {
      console.error(error);
      setAuthError("ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง");
    }
  }

  function handleSessionExpired() {
    setUser(null);
    setAuthError("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่");
    openLogin();
  }

  // รอให้ตรวจสอบ Session เสร็จก่อนแสดงหน้าเว็บ
  if (!authChecked) {
    return (
      <div className="auth-loading">
        <p>กำลังตรวจสอบสถานะการเข้าสู่ระบบ...</p>
      </div>
    );
  }

  // ผู้ที่ยังไม่ได้ Login จะเห็นได้เฉพาะหน้า Login และ Register
  if (!user && page === "home") {
    return (
      <LoginPage
        onBack={openLogin}
        onLogin={handleLogin}
        onRegister={openRegister}
      />
    );
  }

  if (page === "login") {
    return (
      <>
        {authError && (
          <p className="auth-notice" role="alert">
            {authError}
          </p>
        )}

        <LoginPage
          onBack={openLogin}
          onLogin={handleLogin}
          onRegister={openRegister}
        />
      </>
    );
  }

  if (page === "register") {
    return (
      <>
        {authError && (
          <p className="auth-notice" role="alert">
            {authError}
          </p>
        )}

        <RegisterPage
          onBack={openLogin}
          onLogin={openLogin}
        />
      </>
    );
  }

  // แสดงแพลตฟอร์มเฉพาะผู้ที่ Login แล้ว
  return (
    <>
      {authError && (
        <p className="auth-notice" role="alert">
          {authError}
        </p>
      )}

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
