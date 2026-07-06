import { useState, useRef } from "react";
import { motion, useInView } from "motion/react";
import { ArrowRight, Filter, Search, X } from "lucide-react";
import { AppPage } from "../lib/types";

const ALL_PRODUCTS = [
  { name: "Pallet Plástico 4 Entradas 1200x1000", category: "Pallets", description: "Capacidad de carga 1.500 kg dinámico. Fabricado en HDPE virgen. Ideal para racks selectivos y exportación.", image: "https://images.unsplash.com/photo-1586528116022-aeda1613c63d?w=600&h=400&fit=crop&auto=format", specs: ["1.500 kg carga dinámica", "HDPE virgen", "Resistente a humedad"] },
  { name: "Pallet Plástico Semipesado 1200x800", category: "Pallets", description: "Diseño ligero para logística de mediana carga. Apilable y lavable. Apto para cámara frigorífica.", image: "https://images.unsplash.com/photo-1664382953403-fc1ac77073a0?w=600&h=400&fit=crop&auto=format", specs: ["800 kg carga dinámica", "Lavable", "Cámara fría OK"] },
  { name: "Gaveta Industrial GI-45 Azul", category: "Gavetas", description: "45 litros de capacidad. Sistema de apilamiento optimizado. Resistente a impactos y agentes químicos.", image: "https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=600&h=400&fit=crop&auto=format", specs: ["45 L capacidad", "Apilable", "Anti-UV"] },
  { name: "Gaveta Apilable GA-20 Roja", category: "Gavetas", description: "Gaveta ergonómica para líneas de producción. 20 litros. Borde reforzado y fondo ventilado.", image: "https://images.unsplash.com/photo-1700727448686-b314cb5f9948?w=600&h=400&fit=crop&auto=format", specs: ["20 L capacidad", "Fondo ventilado", "Ergonómica"] },
  { name: "Balde Industrial 20L con Tapa", category: "Baldes", description: "Certificación FDA para uso alimenticio. Asa metálica reforzada. Resistente a temperaturas de -20°C a 70°C.", image: "https://images.unsplash.com/photo-1716191300020-b52dec5b70a8?w=600&h=400&fit=crop&auto=format", specs: ["20 L capacidad", "Certificación FDA", "-20°C a 70°C"] },
  { name: "Balde Industrial 12L sin Tapa", category: "Baldes", description: "Uso general en industria y limpieza. Polipropileno de alta densidad. Disponible en varios colores.", image: "https://images.unsplash.com/photo-1552879890-3a06dd3a06c2?w=600&h=400&fit=crop&auto=format", specs: ["12 L capacidad", "Polipropileno HD", "Varios colores"] },
  { name: "Tanque Vertical 2000L", category: "Tanques", description: "Almacenamiento de agua, fertilizantes y líquidos industriales. Pared gruesa con boca de llenado superior.", image: "https://images.unsplash.com/photo-1610891015188-5369212db097?w=600&h=400&fit=crop&auto=format", specs: ["2.000 L capacidad", "HDPE roto-moldeado", "Boca DN150"] },
  { name: "Tanque Horizontal 5000L", category: "Tanques", description: "Tanque de gran capacidad para almacenamiento estacionario. Fabricado en una sola pieza sin soldaduras.", image: "https://images.unsplash.com/photo-1717386255767-52643970d483?w=600&h=400&fit=crop&auto=format", specs: ["5.000 L capacidad", "Sin soldaduras", "Transporte fácil"] },
  { name: "Caja Agrícola CA-30 Naranja", category: "Cajas Agrícolas", description: "Ideal para cosecha de frutas, hortalizas y flores. Base ventilada. Resistente a fungicidas y pesticidas.", image: "https://images.unsplash.com/photo-1775673301865-11860d27573c?w=600&h=400&fit=crop&auto=format", specs: ["30 kg carga", "Base ventilada", "Apilable x6"] },
  { name: "Cajón Cosechero Industrial CC-50", category: "Cajas Agrícolas", description: "Gran capacidad para cosechas voluminosas. Sistema de encastre rápido. Compatible con máquinas cosechadoras.", image: "https://images.unsplash.com/photo-1760307837830-5d5d31fcf25f?w=600&h=400&fit=crop&auto=format", specs: ["50 kg carga", "Encastre rápido", "Apto máquinas"] },
  { name: "Contenedor IBC 1000L", category: "Contenedores", description: "Contenedor intermedio para granel líquido. Marco de acero inoxidable y palet plástico integrado. Válvula DN80.", image: "https://images.unsplash.com/photo-1781243680823-aae6c7f1ff12?w=600&h=400&fit=crop&auto=format", specs: ["1.000 L capacidad", "Acero inox + HDPE", "Válvula DN80"] },
  { name: "Tote Flexitank 500L", category: "Contenedores", description: "Solución intermedia para líquidos de viscosidad media. Tapa desmontable. Apto para apilamiento 2 alto.", image: "https://images.unsplash.com/photo-1717386255773-1e3037c81788?w=600&h=400&fit=crop&auto=format", specs: ["500 L capacidad", "Tapa desmontable", "Apilable x2"] },
];

const CATEGORIES = ["Todos", "Pallets", "Gavetas", "Baldes", "Tanques", "Cajas Agrícolas", "Contenedores"];

interface Props { navigate: (p: AppPage) => void }

export default function ProductsPage({ navigate }: Props) {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [search, setSearch] = useState("");

  const filtered = ALL_PRODUCTS.filter(p => {
    const matchCat = activeCategory === "Todos" || p.category === activeCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
      {/* Hero */}
      <section className="relative pt-36 pb-20 overflow-hidden" style={{ background: "linear-gradient(135deg, #060F24 0%, #0D1B40 50%, #1B3584 100%)" }}>
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-white/80 text-sm font-medium mb-6">
              Catálogo Industrial 2026
            </span>
            <h1 className="text-4xl lg:text-6xl font-extrabold text-white mb-5 leading-tight">Nuestros Productos</h1>
            <p className="text-white/65 text-xl max-w-2xl mx-auto mb-8">Soluciones plásticas de alta ingeniería para cada necesidad de la industria ecuatoriana e internacional.</p>
            <button onClick={() => navigate("contact")} className="px-8 py-4 rounded-xl text-white font-semibold inline-flex items-center gap-2 hover:scale-105 hover:shadow-xl transition-all" style={{ background: "linear-gradient(135deg, #2563EB, #1B3584)" }}>
              Solicitar Cotización <ArrowRight size={17} />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Catalog */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar producto..."
                className="w-full pl-11 pr-10 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-blue-400 transition-all"
              />
              {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><X size={16} /></button>}
            </div>
          </div>

          {/* Category tabs */}
          <div className="flex flex-wrap gap-2 mb-10">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${activeCategory === cat ? "text-white shadow-lg" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`} style={activeCategory === cat ? { background: "linear-gradient(135deg, #1B3584, #2563EB)" } : {}}>
                {cat}
              </button>
            ))}
          </div>

          {/* Count */}
          <p className="text-slate-500 text-sm mb-8">{filtered.length} producto{filtered.length !== 1 ? "s" : ""} encontrado{filtered.length !== 1 ? "s" : ""}</p>

          {/* Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p, i) => <ProductDetailCard key={p.name} product={p} index={i} />)}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-slate-700 font-bold text-lg mb-2">Sin resultados</h3>
              <p className="text-slate-500 text-sm">Prueba con otro término o categoría.</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16" style={{ background: "linear-gradient(135deg, #0D1B40, #1B3584)" }}>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl lg:text-3xl font-extrabold text-white mb-3">¿No encontraste lo que buscas?</h2>
          <p className="text-white/65 mb-6">Fabricamos soluciones personalizadas a medida de tu proceso industrial.</p>
          <button onClick={() => navigate("contact")} className="px-8 py-4 rounded-xl text-white font-semibold hover:scale-105 hover:shadow-xl transition-all" style={{ background: "linear-gradient(135deg, #2563EB, #1e40af)" }}>
            Solicitar Producto Personalizado
          </button>
        </div>
      </section>
    </div>
  );
}

function ProductDetailCard({ product, index }: { product: (typeof ALL_PRODUCTS)[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: (index % 6) * 0.07 }} className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold text-white" style={{ background: "linear-gradient(135deg, #1B3584, #2563EB)" }}>{product.category}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-slate-800 font-bold text-base mb-2 leading-snug">{product.name}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-4">{product.description}</p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {product.specs.map(s => (
            <span key={s} className="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium">{s}</span>
          ))}
        </div>
        <button className="group/btn flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">
          Ver Detalles <ArrowRight size={15} className="group-hover/btn:translate-x-1 transition-transform" />
        </button>
      </div>
    </motion.div>
  );
}
