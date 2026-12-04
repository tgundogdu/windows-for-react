import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Initializes i18next before anything renders or opens a window.
import "./i18n";
import { App } from "./app/app";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
