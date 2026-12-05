import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import CRFForm from "./crf/CRFForm";

// CRF old: only the CRF form, at /crf-form (e.g. /crf-form?step=inquiry-details).
// Any other address (/, old /ra-form links) opens it too, keeping ?step=.
if (window.location.pathname.replace(/\/+$/, "") !== "/crf-form") {
  window.history.replaceState(null, "", "/crf-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CRFForm />
  </React.StrictMode>,
);
