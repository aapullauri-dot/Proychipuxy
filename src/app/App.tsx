import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import {
  Menu,
  X,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Play,
  Building2,
  Truck,
  Wheat,
  Utensils,
  Factory,
  Recycle,
  Leaf,
  Globe,
  Users,
  Clock,
  Package,
  Map,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
  Shield,
  Award,
  CheckCircle,
  Star,
  Eye,
  Layers,
  RefreshCw,
  Wind,
} from "lucide-react";

// ── Hooks ──────────────────────────────────────────────────────────────────
function useScrolled(threshold = 50): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > threshold);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [threshold]);
  return scrolled;
}

function useCountUp(end: number, duration = 2200, trigger = false): number {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let startTime: number | null = null;
    const step = (ts: number) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [end, duration, trigger]);
  return count;
}

// ── Navbar ─────────────────────────────────────────────────────────────────
function Navbar() {
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const links = ["Inicio", "Productos", "Sectores", "Sostenibilidad", "Nosotros", "Contacto"];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/96 backdrop-blur-md shadow-[0_2px_24px_rgba(27,53,132,0.08)]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
            >
              <span className="text-white font-extrabold text-sm tracking-tight">P</span>
            </div>
            <span
              className={`font-extrabold text-xl tracking-tight transition-colors ${
                scrolled ? "text-[#0D1B40]" : "text-white"
              }`}
            >
              PLAST<span style={{ color: "#2563EB" }}>EX</span>
            </span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-7">
            {links.map((l) => (
              <a
                key={l}
                href="#"
                className={`text-sm font-medium transition-colors hover:text-blue-500 ${
                  scrolled ? "text-slate-600" : "text-white/85"
                }`}
              >
                {l}
              </a>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden lg:block">
            <button
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
              style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
            >
              Solicitar Cotización
            </button>
          </div>

          <button
            className={`lg:hidden p-2 rounded-lg transition-colors ${
              scrolled ? "text-slate-700" : "text-white"
            }`}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ${
          open ? "max-h-80 opacity-100" : "max-h-0 opacity-0"
        } bg-white border-t border-slate-100`}
      >
        <div className="px-6 py-5 flex flex-col gap-4">
          {links.map((l) => (
            <a key={l} href="#" className="text-sm font-medium text-slate-700 hover:text-blue-600">
              {l}
            </a>
          ))}
          <button
            className="px-5 py-3 rounded-xl text-sm font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
          >
            Solicitar Cotización
          </button>
        </div>
      </div>
    </header>
  );
}

// ── Hero ───────────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 40%, #1B3584 100%)" }}
    >
      {/* Subtle grid texture */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 w-full pt-28 pb-20">
        <div className="grid lg:grid-cols-[58%_42%] gap-10 lg:gap-14 items-center">
          {/* ── Left ── */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="flex flex-col gap-7"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 w-fit">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white/85 text-sm font-medium">
                Empresa Ecuatoriana · Fundada en 1957
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold text-white leading-[1.08] tracking-tight">
              Soluciones Plásticas para la{" "}
              <span
                style={{
                  backgroundImage: "linear-gradient(90deg, #60A5FA 0%, #34D399 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Industria Ecuatoriana
              </span>
            </h1>

            {/* Sub */}
            <p className="text-white/70 text-lg leading-relaxed max-w-lg">
              67 años liderando la manufactura plástica industrial con tecnología
              de punta, materiales certificados y compromiso real con la
              sostenibilidad.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-4">
              <button className="group flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold border border-white/30 bg-white/10 backdrop-blur-sm transition-all duration-200 hover:bg-white/20 hover:scale-105 active:scale-95">
                Ver Productos
                <ArrowRight
                  size={17}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
              <button
                className="group flex items-center gap-2 px-7 py-3.5 rounded-xl text-white font-semibold transition-all duration-200 hover:scale-105 hover:shadow-xl active:scale-95"
                style={{ background: "linear-gradient(135deg, #2563EB 0%, #1B3584 100%)" }}
              >
                Solicitar Cotización
                <ChevronRight
                  size={17}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>
            </div>

            {/* Virtual Tour Card */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45, ease: "easeOut" }}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 max-w-[460px]"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-[60px] h-[60px] rounded-xl overflow-hidden flex-shrink-0 bg-slate-700">
                  <img
                    src="https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=120&h=120&fit=crop&auto=format"
                    alt="Tour Virtual 360°"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-green-400 text-[11px] font-bold uppercase tracking-wider">
                      Nuevo
                    </span>
                    <span className="w-1 h-1 rounded-full bg-white/30" />
                    <span className="text-white/55 text-xs">Tour Virtual 360°</span>
                  </div>
                  <h3 className="text-white font-semibold text-[15px] leading-snug">
                    Conoce nuestras instalaciones desde cualquier lugar
                  </h3>
                </div>
              </div>
              <p className="text-white/60 text-sm mb-4 leading-relaxed">
                Recorre nuestra planta, procesos productivos y áreas de reciclaje
                mediante una experiencia inmersiva en 360°.
              </p>
              <button
                onClick={() => window.location.href = "/tour360"}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-semibold transition-all duration-200 hover:brightness-110 active:scale-95"
                style={{
                  background:
                    "linear-gradient(135deg, #2563EB 0%, #1B3584 100%)"
                }}
              >
                <Play size={15} className="fill-white" />
                Explorar Planta en 360°
              </button>
              <div className="mt-3 flex items-center justify-center gap-1.5">
                <Eye size={12} className="text-white/40" />
                <span className="text-white/45 text-xs">
                  Compatible con PC, móvil y dispositivos VR
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right image ── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: "easeOut" }}
            className="hidden lg:block"
          >
            <div
              className="relative rounded-2xl overflow-hidden shadow-[0_32px_64px_rgba(0,0,0,0.5)]"
              style={{ height: "620px" }}
            >
              <img
                src="https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=900&h=1100&fit=crop&auto=format"
                alt="Planta industrial moderna PLASTEX con maquinaria de última tecnología"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(6,15,36,0.15) 0%, transparent 40%, rgba(6,15,36,0.55) 100%)",
                }}
              />

              {/* Floating: ISO */}
              <div className="absolute top-5 right-5 bg-white/95 backdrop-blur-sm rounded-xl p-3.5 shadow-xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50">
                  <Shield size={16} style={{ color: "#1B3584" }} />
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Certificación</div>
                  <div className="text-sm font-bold text-slate-800">ISO 9001:2015</div>
                </div>
              </div>

              {/* Floating: PCR */}
              <div className="absolute top-24 left-5 bg-white/95 backdrop-blur-sm rounded-xl p-3.5 shadow-xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-green-50">
                  <Leaf size={16} className="text-green-600" />
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 font-medium">Material PCR</div>
                  <div className="text-sm font-bold text-slate-800">100% Reciclable</div>
                </div>
              </div>

              {/* Floating: clients */}
              <div className="absolute bottom-5 right-5 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl">
                <div className="text-3xl font-extrabold text-slate-800">+1.900</div>
                <div className="text-xs text-slate-500 font-medium">Clientes satisfechos</div>
              </div>

              {/* Floating: experience */}
              <div className="absolute bottom-5 left-5 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-xl">
                <div className="text-3xl font-extrabold text-slate-800">67</div>
                <div className="text-xs text-slate-500 font-medium">Años de experiencia</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-white/40">
        <span className="text-xs font-medium">Descubrir más</span>
        <ChevronDown size={18} className="animate-bounce" />
      </div>
    </section>
  );
}

// ── Metrics Band ───────────────────────────────────────────────────────────
function MetricItem({
  icon: Icon,
  end,
  suffix,
  label,
  delay,
}: {
  icon: React.ElementType;
  end: number;
  suffix: string;
  label: string;
  delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const count = useCountUp(end, 2200, inView);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      className="flex flex-col items-center text-center gap-3"
    >
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/10 border border-white/15">
        <Icon size={24} className="text-white" />
      </div>
      <div className="text-4xl lg:text-5xl font-extrabold text-white tabular-nums">
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="text-white/65 text-sm font-medium max-w-[160px] leading-snug">{label}</div>
    </motion.div>
  );
}

function MetricsBand() {
  return (
    <section
      style={{ background: "linear-gradient(135deg, #0D1B40 0%, #1B3584 100%)" }}
      className="py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
          <MetricItem icon={Clock} end={67} suffix="+" label="Años de experiencia en la industria" delay={0} />
          <MetricItem icon={Users} end={1900} suffix="+" label="Clientes satisfechos a nivel nacional" delay={0.1} />
          <MetricItem icon={Package} end={50} suffix="M+" label="Productos fabricados y entregados" delay={0.2} />
          <MetricItem icon={Map} end={24} suffix="" label="Provincias con cobertura nacional" delay={0.3} />
        </div>
      </div>
    </section>
  );
}

// ── Products ───────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    name: "Pallets Plásticos",
    description:
      "Resistentes y durables, ideales para almacenamiento y transporte en logística industrial.",
    image:
      "https://images.unsplash.com/photo-1586528116022-aeda1613c63d?w=600&h=400&fit=crop&auto=format",
    tag: "Logística",
  },
  {
    name: "Gavetas Industriales",
    description: "Apilables y ergonómicas, diseñadas para líneas de producción y distribución.",
    image:
      "https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=600&h=400&fit=crop&auto=format",
    tag: "Manufactura",
  },
  {
    name: "Baldes Industriales",
    description:
      "Alta resistencia química con certificación alimenticia. Capacidades de 5 a 20 litros.",
    image:
      "https://images.unsplash.com/photo-1716191300020-b52dec5b70a8?w=600&h=400&fit=crop&auto=format",
    tag: "Alimenticio",
  },
  {
    name: "Tanques de Almacenamiento",
    description:
      "Soluciones de almacenamiento de líquidos para industria química, alimenticia y agrícola.",
    image:
      "https://images.unsplash.com/photo-1610891015188-5369212db097?w=600&h=400&fit=crop&auto=format",
    tag: "Almacenamiento",
  },
  {
    name: "Cajas Agrícolas",
    description: "Óptimas para cosecha, transporte y almacenamiento de frutas, verduras y flores.",
    image:
      "https://images.unsplash.com/photo-1700727448686-b314cb5f9948?w=600&h=400&fit=crop&auto=format",
    tag: "Agroindustria",
  },
  {
    name: "Contenedores IBC",
    description:
      "Contenedores industriales de gran capacidad para fluidos y granulados a granel.",
    image:
      "https://images.unsplash.com/photo-1717386255767-52643970d483?w=600&h=400&fit=crop&auto=format",
    tag: "Granel",
  },
];

function ProductCard({
  product,
  index,
}: {
  product: (typeof PRODUCTS)[0];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: index * 0.09 }}
      className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
    >
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <span
            className="px-3 py-1 rounded-full text-xs font-bold text-white"
            style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}
          >
            {product.tag}
          </span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-slate-800 font-bold text-lg mb-2">{product.name}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-4">{product.description}</p>
        <button className="group/btn flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
          Ver Detalles
          <ArrowRight
            size={15}
            className="group-hover/btn:translate-x-1 transition-transform"
          />
        </button>
      </div>
    </motion.div>
  );
}

function ProductsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">
            Catálogo Industrial
          </span>
          <h2 className="text-3xl lg:text-[2.8rem] font-extrabold text-slate-800 mt-3 mb-4 leading-tight">
            Nuestros Productos Destacados
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Soluciones plásticas de alta ingeniería diseñadas para los más
            exigentes procesos industriales del Ecuador.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map((p, i) => (
            <ProductCard key={p.name} product={p} index={i} />
          ))}
        </div>

        <div className="text-center mt-12">
          <button
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
            style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
          >
            Ver Catálogo Completo
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

// ── Sectors ────────────────────────────────────────────────────────────────
const SECTORS = [
  {
    icon: Building2,
    name: "Construcción",
    description: "Encofrados, tuberías y elementos plásticos para obra civil y acabados.",
  },
  {
    icon: Truck,
    name: "Logística",
    description: "Pallets, contenedores y sistemas de almacenamiento para cadena de suministro.",
  },
  {
    icon: Wheat,
    name: "Agroindustria",
    description: "Cajas cosecheras, gavetas y soluciones para poscosecha y exportación.",
  },
  {
    icon: Utensils,
    name: "Industria Alimenticia",
    description: "Empaques con certificación FDA para procesos seguros de manipulación.",
  },
  {
    icon: Factory,
    name: "Manufactura",
    description: "Componentes técnicos y soluciones a medida para líneas de producción.",
  },
];

function SectorsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <section className="py-20 lg:py-28" style={{ backgroundColor: "#F0F4FB" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">
            Industrias
          </span>
          <h2 className="text-3xl lg:text-[2.8rem] font-extrabold text-slate-800 mt-3 mb-4 leading-tight">
            Sectores que Impulsamos
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Desarrollamos soluciones específicas para cada industria, adaptadas
            a los retos productivos de cada sector.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {SECTORS.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group bg-white rounded-2xl p-6 border border-slate-100 hover:border-blue-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                style={{ background: "linear-gradient(135deg, #EEF3FF, #DBEAFE)" }}
              >
                <s.icon size={22} style={{ color: "#2563EB" }} />
              </div>
              <h3 className="text-slate-800 font-bold text-base mb-2">{s.name}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{s.description}</p>
              <div className="mt-4 flex items-center gap-1 text-blue-600 text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                Más info <ChevronRight size={13} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Virtual Experience ─────────────────────────────────────────────────────
function VirtualExperienceSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  const accesses = [
    {
      icon: Factory,
      title: "Recorrido de Planta",
      desc: "Visita cada área de nuestra planta en un recorrido interactivo de 360°.",
    },
    {
      icon: Layers,
      title: "Showroom 3D de Productos",
      desc: "Explora y examina nuestros productos en detalle con visualización 3D.",
    },
    {
      icon: Recycle,
      title: "Centro de Reciclaje",
      desc: "Conoce nuestro proceso de economía circular y gestión responsable.",
    },
  ];

  return (
    <section
      ref={ref}
      className="py-20 lg:py-28 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}
    >
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
          backgroundSize: "36px 36px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-green-400 text-xs font-bold uppercase tracking-[0.2em]">
            Tecnología Inmersiva
          </span>
          <h2 className="text-3xl lg:text-[2.8rem] font-extrabold text-white mt-3 mb-4 leading-tight">
            Experiencia Virtual PLASTEX
          </h2>
          <p className="text-white/65 text-lg max-w-2xl mx-auto">
            Explora nuestras instalaciones, conoce nuestros procesos y descubre
            nuestros productos desde cualquier lugar del mundo.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative rounded-2xl overflow-hidden shadow-2xl bg-slate-800"
            style={{ height: "460px" }}
          >
            <img
              src="https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=900&h=700&fit=crop&auto=format"
              alt="Persona explorando la planta PLASTEX con realidad virtual 360°"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{ background: "rgba(6,15,36,0.25)" }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="w-20 h-20 rounded-full flex items-center justify-center bg-white/20 backdrop-blur-sm border-2 border-white/40 hover:bg-white/30 hover:scale-110 transition-all duration-200">
                <Play size={28} className="text-white fill-white ml-1" />
              </button>
            </div>
            <div className="absolute bottom-4 left-4 right-4">
              <div className="bg-black/55 backdrop-blur-sm rounded-xl px-4 py-3 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
                <span className="text-white text-sm font-medium">
                  Recorrido Virtual · 4K 360°
                </span>
              </div>
            </div>
          </motion.div>

          {/* Accesses + CTA */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col gap-4"
          >
            {accesses.map((a) => (
              <div
                key={a.title}
                className="group flex gap-4 p-4 rounded-xl border border-white/15 bg-white/[0.07] hover:bg-white/[0.12] transition-colors cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-blue-500/20 group-hover:bg-blue-500/30 transition-colors">
                  <a.icon size={22} className="text-blue-300" />
                </div>
                <div>
                  <h3 className="text-white font-semibold mb-1">{a.title}</h3>
                  <p className="text-white/60 text-sm leading-relaxed">{a.desc}</p>
                </div>
              </div>
            ))}

            <button
              className="flex items-center justify-center gap-2 py-4 rounded-xl text-white font-semibold text-base transition-all duration-200 hover:scale-105 hover:shadow-xl mt-2 active:scale-95"
              style={{ background: "linear-gradient(135deg, #2563EB 0%, #1B3584 100%)" }}
            >
              <Globe size={20} />
              Iniciar Experiencia Virtual
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Clients ────────────────────────────────────────────────────────────────
const CLIENTS = [
  "Corporación Favorita",
  "Pronaca",
  "Supermaxi",
  "Holcim Ecuador",
  "Cervecería Nacional",
  "Nestlé Ecuador",
  "Reybanpac",
  "Adelca",
  "Del Monte",
  "Novaecuador",
  "Tropicana",
  "La Fabril",
];

function ClientsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">
            Confianza
          </span>
          <h2 className="text-3xl lg:text-[2.8rem] font-extrabold text-slate-800 mt-3 mb-4 leading-tight">
            Empresas que Confían en PLASTEX
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Las marcas líderes del Ecuador eligen PLASTEX por nuestra calidad,
            confiabilidad y capacidad de respuesta industrial.
          </p>
        </motion.div>

        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-12">
          {CLIENTS.map((c, i) => (
            <motion.div
              key={c}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group bg-slate-50 hover:bg-blue-50 border border-slate-100 hover:border-blue-100 rounded-xl flex items-center justify-center p-4 transition-all duration-200 cursor-pointer"
              style={{ minHeight: "80px" }}
            >
              <span className="text-slate-400 group-hover:text-blue-600 font-semibold text-xs text-center leading-tight transition-colors">
                {c}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-6 lg:gap-12 flex-wrap">
          {[
            { icon: Star, val: "4.9/5", sub: "Satisfacción cliente" },
            { icon: Award, val: "ISO 9001", sub: "Certificación de calidad" },
            { icon: Shield, val: "30+ años", sub: "Experiencia exportando" },
            { icon: CheckCircle, val: "100%", sub: "Productos garantizados" },
          ].map((item) => (
            <div key={item.val} className="flex items-center gap-3">
              <item.icon size={20} style={{ color: "#2563EB" }} />
              <div>
                <div className="font-bold text-slate-800 text-sm">{item.val}</div>
                <div className="text-slate-500 text-xs">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Sustainability ─────────────────────────────────────────────────────────
const SUSTAIN = [
  {
    icon: RefreshCw,
    title: "Economía Circular",
    description:
      "Integramos la reutilización de materiales en todos nuestros ciclos productivos para reducir el impacto ambiental.",
    image:
      "https://images.unsplash.com/photo-1760307837830-5d5d31fcf25f?w=400&h=280&fit=crop&auto=format",
  },
  {
    icon: Leaf,
    title: "Material PCR",
    description:
      "Utilizamos plástico post-consumo reciclado (PCR) en nuestras formulaciones sin comprometer la calidad.",
    image:
      "https://images.unsplash.com/photo-1775673301865-11860d27573c?w=400&h=280&fit=crop&auto=format",
  },
  {
    icon: Recycle,
    title: "Reciclaje Industrial",
    description:
      "Programa propio de recolección y reciclaje de residuos plásticos industriales a nivel nacional.",
    image:
      "https://images.unsplash.com/photo-1781243680823-aae6c7f1ff12?w=400&h=280&fit=crop&auto=format",
  },
  {
    icon: Wind,
    title: "Reducción de Residuos",
    description:
      "Metas anuales de reducción de scrap y desperdicio productivo en un marco de mejora continua.",
    image:
      "https://images.unsplash.com/photo-1552879890-3a06dd3a06c2?w=400&h=280&fit=crop&auto=format",
  },
];

function SustainabilitySection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });

  return (
    <section className="py-20 lg:py-28" style={{ backgroundColor: "#F0F7F4" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="text-green-600 text-xs font-bold uppercase tracking-[0.2em]">
            Medio Ambiente
          </span>
          <h2 className="text-3xl lg:text-[2.8rem] font-extrabold text-slate-800 mt-3 mb-4 leading-tight">
            Comprometidos con la Sostenibilidad
          </h2>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Nuestro compromiso ambiental va más allá del cumplimiento normativo:
            es parte de nuestra identidad y estrategia de futuro.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SUSTAIN.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              className="group bg-white rounded-2xl overflow-hidden border border-green-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
            >
              <div className="relative h-44 overflow-hidden bg-green-50">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.25) 100%)",
                  }}
                />
              </div>
              <div className="p-5">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-green-50">
                  <item.icon size={20} className="text-green-600" />
                </div>
                <h3 className="text-slate-800 font-bold text-base mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-10 p-8 rounded-2xl text-center border border-green-200"
          style={{ background: "linear-gradient(135deg, #DCFCE7, #D1FAE5)" }}
        >
          <h3 className="text-green-800 font-extrabold text-xl mb-2">
            Objetivo 2030: Carbono Neutro
          </h3>
          <p className="text-green-700 text-sm max-w-xl mx-auto">
            PLASTEX se ha comprometido a alcanzar neutralidad de carbono para el
            2030 con planes concretos de reducción de emisiones en toda su
            cadena productiva.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

// ── CTA & Contact ──────────────────────────────────────────────────────────
function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    message: "",
  });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-28 relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0D1B40 0%, #1B3584 100%)" }}
    >
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-start">
          {/* Left text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <span className="text-green-400 text-xs font-bold uppercase tracking-[0.2em]">
              Contacto
            </span>
            <h2 className="text-3xl lg:text-[2.8rem] font-extrabold text-white mt-3 mb-6 leading-tight">
              Solicita una Cotización Personalizada
            </h2>
            <p className="text-white/65 text-lg leading-relaxed mb-8">
              Optimiza tus procesos industriales con soluciones PLASTEX.
              Nuestro equipo técnico te asesora sin costo y responde en menos de
              24 horas.
            </p>

            <div className="flex flex-col gap-5">
              {[
                { icon: Phone, label: "+593 2 290-4000", sub: "Línea corporativa" },
                { icon: Mail, label: "ventas@plastex.com.ec", sub: "Correo comercial" },
                {
                  icon: MapPin,
                  label: "Panamericana Norte Km 7, Quito",
                  sub: "Planta principal",
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/10 flex-shrink-0">
                    <item.icon size={18} className="text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium text-sm">{item.label}</div>
                    <div className="text-white/45 text-xs">{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="bg-white rounded-2xl p-8 shadow-2xl"
          >
            <h3 className="text-slate-800 font-extrabold text-xl mb-6">
              Formulario de Cotización
            </h3>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                    Nombre
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Tu nombre"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                    style={{ focusRingColor: "rgba(37,99,235,0.3)" } as React.CSSProperties}
                  />
                </div>
                <div>
                  <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                    Empresa
                  </label>
                  <input
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    placeholder="Tu empresa"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="correo@empresa.com"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                />
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+593 9..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
                />
              </div>
              <div>
                <label className="text-slate-600 text-sm font-semibold block mb-1.5">
                  Mensaje
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe tus necesidades industriales..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all resize-none"
                />
              </div>
              <button
                className="w-full py-4 rounded-xl text-white font-semibold text-base transition-all duration-200 hover:scale-[1.02] hover:shadow-lg active:scale-95"
                style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
              >
                Enviar Solicitud de Cotización
              </button>
              <p className="text-slate-400 text-xs text-center">
                Respondemos en menos de 24 horas hábiles. Sin compromiso.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ─────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ backgroundColor: "#060F24" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #1B3584 0%, #2563EB 100%)" }}
              >
                <span className="text-white font-extrabold text-sm">P</span>
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                PLAST<span className="text-blue-400">EX</span>
              </span>
            </div>
            <p className="text-white/55 text-sm leading-relaxed mb-6">
              Empresa ecuatoriana líder en manufactura de soluciones plásticas
              industriales. Desde 1957 impulsando la industria del Ecuador.
            </p>
            <div className="flex gap-3">
              {([Facebook, Instagram, Linkedin, Youtube] as React.ElementType[]).map(
                (Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/10 hover:bg-blue-600 transition-colors"
                  >
                    <Icon size={16} className="text-white" />
                  </a>
                )
              )}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-5">
              Productos
            </h4>
            {[
              "Pallets Plásticos",
              "Gavetas Industriales",
              "Baldes Industriales",
              "Tanques",
              "Cajas Agrícolas",
              "Contenedores IBC",
            ].map((item) => (
              <a
                key={item}
                href="#"
                className="block text-white/60 text-sm hover:text-white transition-colors mb-2.5"
              >
                {item}
              </a>
            ))}
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-5">
              Empresa
            </h4>
            {[
              "Quiénes Somos",
              "Historia",
              "Sostenibilidad",
              "Certificaciones",
              "Blog Industrial",
              "Trabaja con Nosotros",
            ].map((item) => (
              <a
                key={item}
                href="#"
                className="block text-white/60 text-sm hover:text-white transition-colors mb-2.5"
              >
                {item}
              </a>
            ))}
          </div>

          {/* Contact + Certifications */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-5">
              Contacto
            </h4>
            <div className="flex flex-col gap-4 mb-7">
              <div className="flex items-start gap-3">
                <MapPin size={15} className="text-blue-400 mt-0.5 flex-shrink-0" />
                <span className="text-white/60 text-sm">
                  Panamericana Norte Km 7, Quito, Ecuador
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={15} className="text-blue-400 flex-shrink-0" />
                <span className="text-white/60 text-sm">+593 2 290-4000</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={15} className="text-blue-400 flex-shrink-0" />
                <span className="text-white/60 text-sm">info@plastex.com.ec</span>
              </div>
            </div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-white/35 mb-3">
              Certificaciones
            </h4>
            <div className="flex gap-2 flex-wrap">
              {["ISO 9001", "ISO 14001", "INEN", "FDA"].map((cert) => (
                <span
                  key={cert}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-white/20 text-white/65"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/35 text-sm">
            © 2024 PLASTEX S.A. Todos los derechos reservados.
          </p>
          <div className="flex flex-wrap gap-6 justify-center">
            {["Política de Privacidad", "Términos de Uso", "Política de Cookies"].map(
              (item) => (
                <a
                  key={item}
                  href="#"
                  className="text-white/35 text-sm hover:text-white/65 transition-colors"
                >
                  {item}
                </a>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── App ────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <div
      className="min-h-screen bg-background"
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      <Navbar />
      <HeroSection />
      <MetricsBand />
      <ProductsSection />
      <SectorsSection />
      <VirtualExperienceSection />
      <ClientsSection />
      <SustainabilitySection />
      <CTASection />
      <Footer />
    </div>
  );
}
