import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import RAFormV4 from "./RAFormV4";

// RA form v4 only: every address opens the form at /ra-form4 (keeping ?step=).
if (window.location.pathname !== "/ra-form4") {
  window.history.replaceState(null, "", "/ra-form4" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RAFormV4 />
  </React.StrictMode>,
);
