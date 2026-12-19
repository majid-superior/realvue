import { useCallback, useEffect, useState } from "react";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { CtaBanner } from "./components/sections/CtaBanner";
import { Features } from "./components/sections/Features";
import { Hero } from "./components/sections/Hero";
import { HowItWorks } from "./components/sections/HowItWorks";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { PublicBusinessPage } from "./pages/PublicBusinessPage";

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
      setPathname(path);
    }
    window.scrollTo({ top: 0 });
  }, []);

  if (pathname === "/login") {
    return <LoginPage onNavigate={navigate} />;
  }

  if (pathname === "/register") {
    return <RegisterPage onNavigate={navigate} />;
  }

  const businessMatch = pathname.match(/^\/business\/(\d+)\/?$/);
  if (businessMatch) {
    return (
      <PublicBusinessPage
        businessId={Number(businessMatch[1])}
        onNavigate={navigate}
      />
    );
  }

  if (pathname === "/dashboard") {
    const isAuthenticated =
      Boolean(localStorage.getItem("auth_token")) ||
      Boolean(localStorage.getItem("auth_user"));

    if (!isAuthenticated) {
      return <LoginPage onNavigate={navigate} />;
    }

    return <DashboardPage onNavigate={navigate} />;
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Header onNavigate={navigate} />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}

export default App;
