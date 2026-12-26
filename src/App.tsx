
import { useEffect, useState } from "react";
import "./index.css";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  const [page, setPage] = useState(
    window.location.hash === "#register" ? "register" : "home"
  );

  useEffect(() => {
    function handleHashChange() {
      setPage(window.location.hash === "#register" ? "register" : "home");
    }

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  function openRegister() {
    window.location.hash = "register";
  }

  function openHome() {
    window.location.hash = "";
  }

  if (page === "register") {
    return <RegisterPage onBack={openHome} />;
  }

  return <HomePage onRegister={openRegister} />;
}

export default App;
