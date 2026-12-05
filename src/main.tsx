import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import TISForm from "./tis/TISForm";

// TIS old: only the TIS form, at /tis-form (e.g. /tis-form?step=household-and-vehicles).
// Any other address (/, old /crf-form links) opens it too, keeping ?step=.
if (window.location.pathname.replace(/\/+$/, "") !== "/tis-form") {
  window.history.replaceState(null, "", "/tis-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TISForm />
  </React.StrictMode>,
);
