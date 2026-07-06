import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { Building2, Truck, Wheat, Utensils, Factory, ArrowRight, CheckCircle } from "lucide-react";
import { AppPage } from "../lib/types";

const SECTORS = [
  {
    icon: Building2,
    name: "Construcción",
    description: "Soluciones plásticas de alto rendimiento para la industria de la construcción ecuatoriana. Desde encofrados hasta sistemas de tuberías y almacenamiento de materiales.",
    image: "https://images.unsplash.com/photo-1586528116022-aeda1613c63d?w=700&h=500&fit=crop&auto=format",
    products: ["Tanques de agua potable", "Gavetas para materiales", "Pallets de almacén", "Contenedores para residuos"],
    clients: ["Holcim Ecuador", "UCEM", "Lafarge"],
    color: "#2563EB",
  },
  {
    icon: Truck,
    name: "Logística y Distribución",
    description: "Optimiza tu cadena de suministro con sistemas de palletización plástica reutilizables, gavetas apilables y contenedores de gran capacidad para almacenamiento y transporte.",
    image: "https://images.unsplash.com/photo-1664382953403-fc1ac77073a0?w=700&h=500&fit=crop&auto=format",
    products: ["Pallets 4 entradas", "Pallets exportación", "Contenedores IBC", "Gavetas industriales"],
    clients: ["DHL Ecuador", "Corporación Favorita", "Pronaca"],
    color: "#7C3AED",
  },
  {
    icon: Wheat,
    name: "Agroindustria",
    description: "Apoyamos la producción agrícola y la exportación con cajas cosecheras de alta resistencia, gavetas ventiladas y soluciones de almacenamiento para poscosecha.",
    image: "https://images.unsplash.com/photo-1700727448686-b314cb5f9948?w=700&h=500&fit=crop&auto=format",
    products: ["Cajas agrícolas CA-30", "Cajones cosecheros CC-50", "Cajas ventiladas CV-15", "Gavetas de poscosecha"],
    clients: ["Reybanpac", "Del Monte Ecuador", "Tropicana"],
    color: "#16A34A",
  },
  {
    icon: Utensils,
    name: "Industria Alimenticia",
    description: "Certificados FDA y INEN para el manejo seguro de alimentos. Nuestros baldes, gavetas y contenedores cumplen con los más exigentes estándares sanitarios internacionales.",
    image: "https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=700&h=500&fit=crop&auto=format",
    products: ["Baldes 20L alimenticio", "Gavetas certificadas FDA", "Tanques de proceso", "Pallets sanitarios"],
    clients: ["Nestlé Ecuador", "Cervecería Nacional", "La Fabril"],
    color: "#EA580C",
  },
  {
    icon: Factory,
    name: "Manufactura e Industria",
    description: "Componentes técnicos plásticos y soluciones a medida para automatizar y mejorar la eficiencia de líneas de producción en sectores petroquímico, textil y metalmecánico.",
    image: "https://images.unsplash.com/photo-1717386255767-52643970d483?w=700&h=500&fit=crop&auto=format",
    products: ["Gavetas de producción", "Pallets industriales", "Contenedores de proceso", "Bandejas y tolvas"],
    clients: ["Adelca", "Novaecuador", "Enkador"],
    color: "#0891B2",
  },
];

interface Props { navigate: (p: AppPage) => void }

export default function SectorsPage({ navigate }: Props) {
  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden" style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}>
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="text-blue-300 text-xs font-bold uppercase tracking-[0.2em] block mb-4">Sectores Industriales</span>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">Sectores que Impulsamos</h1>
            <p className="text-white/65 text-xl max-w-2xl mx-auto">
              Con 67 años de experiencia, PLASTEX provee soluciones específicas para los sectores más dinámicos de la economía ecuatoriana.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sectors */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col gap-20">
            {SECTORS.map((sector, i) => (
              <SectorBlock key={sector.name} sector={sector} reversed={i % 2 === 1} navigate={navigate} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16" style={{ background: "linear-gradient(135deg, #0D1B40, #1B3584)" }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white mb-3">¿Tu sector no está listado?</h2>
          <p className="text-white/65 mb-6">Desarrollamos soluciones para cualquier industria que requiera componentes plásticos de alta calidad.</p>
          <button onClick={() => navigate("contact")} className="px-8 py-4 rounded-xl text-white font-semibold hover:scale-105 hover:shadow-xl transition-all" style={{ background: "linear-gradient(135deg, #2563EB, #1e40af)" }}>
            Consultarnos
          </button>
        </div>
      </section>
    </div>
  );
}

function SectorBlock({ sector, reversed, navigate }: { sector: (typeof SECTORS)[0]; reversed: boolean; navigate: (p: AppPage) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7 }} className={`grid lg:grid-cols-2 gap-12 items-center ${reversed ? "lg:grid-flow-dense" : ""}`}>
      <div className={reversed ? "lg:col-start-2" : ""}>
        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5" style={{ backgroundColor: sector.color + "15" }}>
          <sector.icon size={28} style={{ color: sector.color }} />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-4">{sector.name}</h2>
        <p className="text-slate-500 text-lg leading-relaxed mb-6">{sector.description}</p>
        <div className="mb-6">
          <h3 className="text-slate-700 font-bold text-sm uppercase tracking-wider mb-3">Productos utilizados</h3>
          <div className="flex flex-col gap-2">
            {sector.products.map(p => (
              <div key={p} className="flex items-center gap-2.5">
                <CheckCircle size={16} style={{ color: sector.color }} className="flex-shrink-0" />
                <span className="text-slate-600 text-sm">{p}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mb-6">
          <h3 className="text-slate-700 font-bold text-sm uppercase tracking-wider mb-3">Clientes representativos</h3>
          <div className="flex flex-wrap gap-2">
            {sector.clients.map(c => (
              <span key={c} className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold">{c}</span>
            ))}
          </div>
        </div>
        <button onClick={() => navigate("contact")} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold hover:scale-105 hover:shadow-lg transition-all text-sm" style={{ background: `linear-gradient(135deg, ${sector.color}, ${sector.color}cc)` }}>
          Solicitar Solución para este Sector <ArrowRight size={15} />
        </button>
      </div>
      <div className={`relative rounded-2xl overflow-hidden shadow-xl ${reversed ? "lg:col-start-1" : ""}`} style={{ height: "400px" }}>
        <img src={sector.image} alt={sector.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${sector.color}33 0%, transparent 60%)` }} />
        <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-sm rounded-xl p-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: sector.color + "20" }}>
              <sector.icon size={16} style={{ color: sector.color }} />
            </div>
            <div>
              <div className="text-slate-800 font-bold text-sm">{sector.name}</div>
              <div className="text-slate-500 text-xs">{sector.products.length} soluciones disponibles</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
