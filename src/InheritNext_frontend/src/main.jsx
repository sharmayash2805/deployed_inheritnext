// Polyfill global & process for browser runtime environments (Vercel, Render, Netlify)
if (typeof window !== "undefined") {
  if (!window.global) window.global = window;
  if (!window.process) window.process = { env: {} };
}

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.scss";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
