// Catálogo oficial de productos PLASTEX Ecuador

export interface CatalogProduct {
  name: string;
  category: string;
  defaultUnit: string;
}

export const CATALOG: CatalogProduct[] = [
  // Logística y almacenamiento
  { name: "Gaveta plástica lisa",              category: "Logística",   defaultUnit: "Unidad" },
  { name: "Gaveta plástica calada",            category: "Logística",   defaultUnit: "Unidad" },
  { name: "Jaba plástica",                     category: "Logística",   defaultUnit: "Unidad" },
  { name: "Caja pallet",                       category: "Logística",   defaultUnit: "Unidad" },
  { name: "Pallet plástico 4 entradas",        category: "Logística",   defaultUnit: "Unidad" },
  { name: "Pallet plástico semipesado",        category: "Logística",   defaultUnit: "Unidad" },
  { name: "Pallet plástico exportación",       category: "Logística",   defaultUnit: "Unidad" },
  { name: "Gavetero modular",                  category: "Logística",   defaultUnit: "Unidad" },
  { name: "Contenedor industrial",             category: "Logística",   defaultUnit: "Unidad" },
  { name: "Contenedor IBC 1000L",             category: "Logística",   defaultUnit: "Unidad" },
  { name: "Collar plegable para pallet",       category: "Logística",   defaultUnit: "Unidad" },
  // Baldes y contenedores
  { name: "Balde 1 galón",                     category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Balde 5 galones",                   category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Balde uso alimenticio",             category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Caneca 20 litros",                  category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Contenedor con tapa",               category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Bidón industrial",                  category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Recipiente para líquidos",          category: "Baldes",      defaultUnit: "Unidad" },
  { name: "Recipiente para químicos",          category: "Baldes",      defaultUnit: "Unidad" },
  // Agroindustria
  { name: "Gaveta para frutas",                category: "Agroindustria", defaultUnit: "Unidad" },
  { name: "Gaveta para verduras",              category: "Agroindustria", defaultUnit: "Unidad" },
  { name: "Gaveta para flores",                category: "Agroindustria", defaultUnit: "Unidad" },
  { name: "Gaveta para pesca",                 category: "Agroindustria", defaultUnit: "Unidad" },
  { name: "Gaveta para camarón",               category: "Agroindustria", defaultUnit: "Unidad" },
  { name: "Semillero plástico",                category: "Agroindustria", defaultUnit: "Unidad" },
  { name: "Canastilla agrícola",               category: "Agroindustria", defaultUnit: "Unidad" },
  // Thermal Packaging (EPS)
  { name: "Cooler 9 litros",                   category: "Thermal EPS", defaultUnit: "Unidad" },
  { name: "Cooler 13 litros",                  category: "Thermal EPS", defaultUnit: "Unidad" },
  { name: "Cooler 80 litros",                  category: "Thermal EPS", defaultUnit: "Unidad" },
  { name: "Nevera térmica",                    category: "Thermal EPS", defaultUnit: "Unidad" },
  { name: "Caja térmica EPS",                  category: "Thermal EPS", defaultUnit: "Unidad" },
  { name: "Caja ISO transporte farmacéutico",  category: "Thermal EPS", defaultUnit: "Unidad" },
  { name: "Aislante térmico EPS",              category: "Thermal EPS", defaultUnit: "Metro" },
  // Envases para alimentos
  { name: "Balde para alimentos",              category: "Alimentos",   defaultUnit: "Unidad" },
  { name: "Envase plástico",                   category: "Alimentos",   defaultUnit: "Unidad" },
  { name: "Contenedor para alimentos",         category: "Alimentos",   defaultUnit: "Unidad" },
  { name: "Empaque industria alimenticia",     category: "Alimentos",   defaultUnit: "Paquete" },
  // Construcción
  { name: "Casetón plástico",                  category: "Construcción", defaultUnit: "Unidad" },
  { name: "Casetón de EPS",                    category: "Construcción", defaultUnit: "Unidad" },
  { name: "Panel SIP",                         category: "Construcción", defaultUnit: "Metro" },
  { name: "Bloque Geofoam",                    category: "Construcción", defaultUnit: "Unidad" },
  { name: "Cielo raso plástico",               category: "Construcción", defaultUnit: "Metro" },
  { name: "Enchape térmico",                   category: "Construcción", defaultUnit: "Metro" },
  { name: "Cenefa decorativa",                 category: "Construcción", defaultUnit: "Metro" },
  // Bazar y papelería
  { name: "Esfera de espuma EPS",              category: "Bazar EPS",   defaultUnit: "Unidad" },
  { name: "Plancha de poliestireno",           category: "Bazar EPS",   defaultUnit: "Unidad" },
  { name: "Circunferencia de espuma",          category: "Bazar EPS",   defaultUnit: "Unidad" },
  { name: "Granulado EPS",                     category: "Bazar EPS",   defaultUnit: "Kilogramo" },
  { name: "Troquelado para manualidades",      category: "Bazar EPS",   defaultUnit: "Paquete" },
];

export const CATALOG_CATEGORIES = [...new Set(CATALOG.map(p => p.category))];

export const UNITS = ["Unidad","Metro","Kilogramo","Litro","Rollo","Paquete","Caja","Docena","Galón"];
