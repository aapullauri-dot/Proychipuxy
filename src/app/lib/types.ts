export type PublicPage =
  | "home"
  | "products"
  | "sectors"
  | "sustainability"
  | "virtual-tour"
  | "about"
  | "contact";

export type EmployeePage =
  | "employee-login"
  | "employee-dashboard"
  | "employee-inventory"
  | "employee-reconstruction"
  | "employee-reports"
  | "employee-security";

export type AppPage = PublicPage | EmployeePage;

export interface NavProps {
  page: AppPage;
  navigate: (p: AppPage) => void;
}

export interface InventoryItem {
  id: string;
  product: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  maxStock: number;
  location: string;
  lastUpdate: string;
  status: "ok" | "low" | "critical" | "excess";
  unitPrice: number;
  totalValue: number;
  supplier: string;
  unit: string;
}

export interface ReconstructionRecord {
  id: string;
  date: string;
  baseInventory: string;
  createdBy: string;
  changesCount: number;
  totalVariation: string;
  status: "completed" | "in-progress";
}
