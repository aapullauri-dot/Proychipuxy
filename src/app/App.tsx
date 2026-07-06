import { useState, useEffect } from "react";
import { AppPage } from "./lib/types";
import { session, UserInfo } from "./lib/api";

// Public
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import SectorsPage from "./pages/SectorsPage";
import SustainabilityPage from "./pages/SustainabilityPage";
import VirtualTourPage from "./pages/VirtualTourPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";

// Employee
import LoginPage from "./employee/LoginPage";
import EmployeeLayout from "./employee/Layout";
import DashboardPage from "./employee/DashboardPage";
import InventoryPage from "./employee/InventoryPage";
import ReconstructionPage from "./employee/ReconstructionPage";
import ReportsPage from "./employee/ReportsPage";
import SecurityPage from "./employee/SecurityPage";

const EMPLOYEE_PAGES: AppPage[] = [
  "employee-dashboard",
  "employee-inventory",
  "employee-reconstruction",
  "employee-reports",
  "employee-security",
];

export default function App() {
  const [page, setPage] = useState<AppPage>("home");
  const [user, setUser] = useState<UserInfo | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // ── Crítico 2: recuperar sesión al arrancar ────────────────────────────
  useEffect(() => {
    if (session.isValid()) {
      const savedUser = session.getUser();
      if (savedUser) setUser(savedUser);
    } else {
      session.clear(); // limpiar token expirado
    }
    setAuthReady(true);
  }, []);

  const isAuth = !!user;

  const navigate = (p: AppPage) => {
    if (EMPLOYEE_PAGES.includes(p) && !isAuth) {
      setPage("employee-login");
    } else {
      setPage(p);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogin = (u: UserInfo) => {
    setUser(u);
    setPage("employee-dashboard");
  };

  const handleLogout = () => {
    session.clear();
    setUser(null);
    setPage("home");
  };

  const font = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

  // Esperar a que se verifique la sesión antes de renderizar
  if (!authReady) return null;

  // ── Login ──────────────────────────────────────────────────────────────
  if (page === "employee-login") {
    return (
      <div style={font}>
        <LoginPage navigate={navigate} onLogin={handleLogin} />
      </div>
    );
  }

  // ── Portal empleados ──────────────────────────────────────────────────
  if (EMPLOYEE_PAGES.includes(page)) {
    if (!isAuth) {
      setPage("employee-login");
      return null;
    }
    return (
      <EmployeeLayout page={page} navigate={navigate} onLogout={handleLogout} user={user!}>
        {page === "employee-dashboard"    && <DashboardPage navigate={navigate} user={user!} />}
        {page === "employee-inventory"    && <InventoryPage />}
        {page === "employee-reconstruction" && <ReconstructionPage />}
        {page === "employee-reports"      && <ReportsPage navigate={navigate} />}
        {page === "employee-security"    && <SecurityPage navigate={navigate} user={user!} />}
      </EmployeeLayout>
    );
  }

  // ── Sitio público ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background" style={font}>
      <Navbar page={page} navigate={navigate} />
      <main>
        {page === "home"           && <HomePage navigate={navigate} />}
        {page === "products"       && <ProductsPage navigate={navigate} />}
        {page === "sectors"        && <SectorsPage navigate={navigate} />}
        {page === "sustainability" && <SustainabilityPage navigate={navigate} />}
        {page === "virtual-tour"   && <VirtualTourPage navigate={navigate} />}
        {page === "about"          && <AboutPage navigate={navigate} />}
        {page === "contact"        && <ContactPage navigate={navigate} />}
      </main>
      <Footer navigate={navigate} />
    </div>
  );
}
