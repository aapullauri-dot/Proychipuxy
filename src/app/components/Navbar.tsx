import { useState, useEffect } from "react";
import { Menu, X, Lock } from "lucide-react";
import { AppPage, NavProps } from "../lib/types";

const NAV_LINKS: { label: string; page: AppPage }[] = [
  { label: "Inicio", page: "home" },
  { label: "Productos", page: "products" },
  { label: "Sectores", page: "sectors" },
  { label: "Sostenibilidad", page: "sustainability" },
  { label: "Nosotros", page: "about" },
  { label: "Contacto", page: "contact" },
];

export default function Navbar({ page, navigate }: NavProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const onHeroPage =
    page === "home" ||
    page === "products" ||
    page === "sectors" ||
    page === "sustainability" ||
    page === "virtual-tour" ||
    page === "about" ||
    page === "contact";

  const transparent = onHeroPage && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        transparent
          ? "bg-transparent"
          : "bg-white/97 backdrop-blur-md shadow-[0_2px_24px_rgba(27,53,132,0.08)]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5"
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)",
              }}
            >
              <span className="text-white font-extrabold text-sm tracking-tight">
                P
              </span>
            </div>
            <span
              className={`font-extrabold text-xl tracking-tight transition-colors ${
                transparent ? "text-white" : "text-[#0D1B40]"
              }`}
            >
              PLAST<span style={{ color: "#2563EB" }}>EX</span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((l) => (
              <button
                key={l.page}
                onClick={() => navigate(l.page)}
                className={`text-sm font-medium transition-colors hover:text-blue-500 ${
                  page === l.page
                    ? "text-blue-600"
                    : transparent
                    ? "text-white/85"
                    : "text-slate-600"
                }`}
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => navigate("employee-login")}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 hover:scale-105 ${
                transparent
                  ? "border-white/30 text-white bg-white/10 hover:bg-white/20"
                  : "border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600"
              }`}
            >
              <Lock size={14} />
              Portal Empleados
            </button>
            <button
              onClick={() => navigate("contact")}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
              style={{
                background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)",
              }}
            >
              Solicitar Cotización
            </button>
          </div>

          <button
            className={`lg:hidden p-2 rounded-lg ${
              transparent ? "text-white" : "text-slate-700"
            }`}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ${
          open ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"
        } bg-white border-t border-slate-100`}
      >
        <div className="px-6 py-5 flex flex-col gap-3">
          {NAV_LINKS.map((l) => (
            <button
              key={l.page}
              onClick={() => {
                navigate(l.page);
                setOpen(false);
              }}
              className={`text-left text-sm font-medium py-1 ${
                page === l.page ? "text-blue-600" : "text-slate-700"
              } hover:text-blue-600`}
            >
              {l.label}
            </button>
          ))}
          <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
            <button
              onClick={() => {
                navigate("employee-login");
                setOpen(false);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-700"
            >
              <Lock size={14} />
              Portal Empleados
            </button>
            <button
              onClick={() => {
                navigate("contact");
                setOpen(false);
              }}
              className="px-5 py-3 rounded-xl text-sm font-semibold text-white"
              style={{
                background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)",
              }}
            >
              Solicitar Cotización
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
