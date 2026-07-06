import "aframe";
import { useRef, useState, useEffect } from "react";
import { motion, useInView, AnimatePresence } from "motion/react";
import { Play, Globe, Factory, Recycle, Layers, Monitor, Smartphone, Headphones, ArrowRight, X, Maximize2 } from "lucide-react";
import { AppPage } from "../lib/types";

interface Props { navigate: (p: AppPage) => void }

const TOUR_AREAS = [
  { icon: Factory, name: "Planta de Producción", desc: "Recorre las líneas de inyección, soplado y rotomoldeo con maquinaria de última generación.", image: "https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=600&h=400&fit=crop&auto=format", duration: "8 min" },
  { icon: Layers, name: "Showroom 3D de Productos", desc: "Explora y examina cada producto en detalle con visualización tridimensional interactiva.", image: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=600&h=400&fit=crop&auto=format", duration: "5 min" },
  { icon: Recycle, name: "Centro de Reciclaje", desc: "Conoce nuestro proceso de economía circular desde la recolección hasta el producto final PCR.", image: "https://images.unsplash.com/photo-1760307837830-5d5d31fcf25f?w=600&h=400&fit=crop&auto=format", duration: "6 min" },
  { icon: Globe, name: "Laboratorio de Calidad", desc: "Visita nuestro laboratorio de ensayos físicos y químicos donde certificamos cada lote de producción.", image: "https://images.unsplash.com/photo-1716191300020-b52dec5b70a8?w=600&h=400&fit=crop&auto=format", duration: "4 min" },
];

// Componente A-Frame declarado como web component para que React no se queje
declare global {
  namespace JSX {
    interface IntrinsicElements {
      "a-scene": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { embedded?: boolean; vr_mode_ui?: string }, HTMLElement>;
      "a-sky": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { src?: string; rotation?: string }, HTMLElement>;
      "a-camera": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & { position?: string; "look-controls"?: string; "wasd-controls"?: string }, HTMLElement>;
    }
  }
}

function Tour360Modal({ onClose }: { onClose: () => void }) {
  // Evitar scroll del body mientras el modal está abierto
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: "#000" }}
    >
      {/* Barra superior */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-5 py-4"
        style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)" }}>
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white font-semibold text-sm">Recorrido Virtual PLASTEX 360°</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-white/50 text-xs hidden sm:block">Arrastra para mirar · Scroll para zoom</span>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 border border-white/20 text-white hover:bg-white/25 transition-all"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Visor A-Frame 360° — ocupa toda la pantalla */}
      <a-scene embedded vr_mode_ui="enabled: true" style={{ width: "100%", height: "100%" }}>
        <a-sky src="/planta360.jpg" rotation="0 -90 0" />
        <a-camera position="0 1.6 0" look-controls="reverseMouseDrag: false" wasd-controls="enabled: false" />
      </a-scene>

      {/* Hint inferior */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
        <div className="bg-black/50 border border-white/20 backdrop-blur-sm rounded-full px-5 py-2 text-white/60 text-xs font-medium flex items-center gap-2">
          <Maximize2 size={13} /> Haz clic en el ícono VR para modo inmersivo
        </div>
      </div>
    </motion.div>
  );
}

export default function VirtualTourPage({ navigate }: Props) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      {/* Modal 360° con A-Frame */}
      <AnimatePresence>
        {showModal && <Tour360Modal onClose={() => setShowModal(false)} />}
      </AnimatePresence>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center overflow-hidden" style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}>
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "36px 36px" }} />
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=1600&h=900&fit=crop&auto=format" alt="Planta PLASTEX" className="w-full h-full object-cover opacity-15" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-20 w-full">
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-center">
            <span className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 rounded-full px-4 py-1.5 text-blue-300 text-sm font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> Tecnología Inmersiva 360°
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white mb-6 leading-tight">
              Recorrido Virtual<br />
              <span style={{ backgroundImage: "linear-gradient(90deg, #60A5FA 0%, #34D399 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                PLASTEX 360°
              </span>
            </h1>
            <p className="text-white/65 text-xl max-w-2xl mx-auto mb-10">
              Explora nuestra planta industrial de manera inmersiva desde cualquier dispositivo. Conoce nuestros procesos, tecnología y compromiso con la calidad.
            </p>

            {/* Botón Play → abre visor 360° */}
            <div className="flex flex-col items-center gap-6">
              <button
                onClick={() => setShowModal(true)}
                className="group w-28 h-28 rounded-full flex items-center justify-center border-2 border-white/40 bg-white/15 backdrop-blur-sm hover:bg-white/25 hover:scale-110 transition-all duration-300 shadow-2xl"
              >
                <Play size={40} className="text-white fill-white ml-2" />
              </button>
              <span className="text-white/55 text-sm">Iniciar Recorrido Virtual</span>
            </div>

            {/* Device compatibility */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
              {[
                { icon: Monitor, label: "PC / Mac" },
                { icon: Smartphone, label: "iOS / Android" },
                { icon: Headphones, label: "Meta Quest / VR" },
              ].map(d => (
                <div key={d.label} className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2">
                  <d.icon size={16} className="text-blue-300" />
                  <span className="text-white/70 text-sm font-medium">{d.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Tour areas */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">Áreas de Recorrido</span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-800 mt-3 mb-4">Elige tu Destino Virtual</h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">Cada área está filmada en alta resolución con cámaras 360° de última generación.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TOUR_AREAS.map((area, i) => <TourAreaCard key={area.name} area={area} index={i} onPlay={() => setShowModal(true)} />)}
          </div>
        </div>
      </section>

      {/* Tech specs */}
      <section className="py-16" style={{ backgroundColor: "#F0F4FB" }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-blue-600 text-xs font-bold uppercase tracking-[0.2em]">Tecnología</span>
              <h2 className="text-3xl font-extrabold text-slate-800 mt-3 mb-5">Experiencia de Nivel Profesional</h2>
              <div className="flex flex-col gap-4">
                {[
                  ["Resolución 8K 360°", "Cámaras Insta360 Pro 2 de alta resolución."],
                  ["Audio Espacial 3D", "Sistema de audio binaural para inmersión total."],
                  ["Hotspots Interactivos", "Puntos de información sobre productos y procesos."],
                  ["Sin instalación", "Funciona directo en el navegador sin plugins."],
                ].map(([title, desc]) => (
                  <div key={title} className="flex gap-4 p-4 bg-white rounded-xl border border-slate-100">
                    <div className="w-2 h-2 rounded-full mt-2 bg-blue-500 flex-shrink-0" />
                    <div>
                      <div className="text-slate-800 font-bold text-sm">{title}</div>
                      <div className="text-slate-500 text-sm">{desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden shadow-xl" style={{ height: "380px" }}>
              <img src="https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=800&h=600&fit=crop&auto=format" alt="VR Experience PLASTEX" className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: "rgba(13,27,64,0.35)" }} />
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setShowModal(true)}
                  className="w-16 h-16 rounded-full flex items-center justify-center bg-white/25 backdrop-blur-sm border-2 border-white/40 hover:bg-white/35 hover:scale-110 transition-all"
                >
                  <Play size={22} className="text-white fill-white ml-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16" style={{ background: "linear-gradient(135deg, #0D1B40, #1B3584)" }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white mb-3">¿Quieres una visita en persona?</h2>
          <p className="text-white/65 mb-6">Coordina una visita presencial a nuestras instalaciones en Quito.</p>
          <button onClick={() => navigate("contact")} className="px-8 py-4 rounded-xl text-white font-semibold hover:scale-105 hover:shadow-xl transition-all inline-flex items-center gap-2" style={{ background: "linear-gradient(135deg, #2563EB, #1e40af)" }}>
            Coordinar Visita <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}

function TourAreaCard({ area, index, onPlay }: { area: (typeof TOUR_AREAS)[0]; index: number; onPlay: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onClick={onPlay}
      className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
    >
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img src={area.image} alt={area.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(13,27,64,0.35)" }}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-white/25 backdrop-blur-sm border border-white/40 group-hover:scale-110 transition-transform">
            <Play size={18} className="text-white fill-white ml-0.5" />
          </div>
        </div>
        <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1 text-white/80 text-xs font-medium">
          {area.duration}
        </div>
      </div>
      <div className="p-5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: "linear-gradient(135deg, #EEF3FF, #DBEAFE)" }}>
          <area.icon size={18} style={{ color: "#2563EB" }} />
        </div>
        <h3 className="text-slate-800 font-bold text-base mb-1.5">{area.name}</h3>
        <p className="text-slate-500 text-sm leading-relaxed">{area.desc}</p>
      </div>
    </motion.div>
  );
}
