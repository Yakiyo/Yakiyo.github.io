import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import { HobbiesPage } from "./HobbiesPage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HobbiesPage />
  </StrictMode>,
);
