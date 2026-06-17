
  import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./app/App.tsx";
import VirtualTour from "./app/components/pages/VirtualTour.tsx";

import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/tour360" element={<VirtualTour />} />
    </Routes>
  </BrowserRouter>
);