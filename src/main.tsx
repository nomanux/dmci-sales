import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import RAFormV4 from "./RAFormV4";
import CRFForm from "./crf/CRFForm";

// Two flows: the RA form at /ra-form (e.g. /ra-form?step=additional-documents)
// and the CRF form at /crf-form (e.g. /crf-form?step=inquiry-details).
// Any other address (/, old /ra-form4 links) opens the RA form, keeping ?step=.
const isCrf = window.location.pathname.replace(/\/+$/, "") === "/crf-form";
if (!isCrf && window.location.pathname !== "/ra-form") {
  window.history.replaceState(null, "", "/ra-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>{isCrf ? <CRFForm /> : <RAFormV4 />}</React.StrictMode>,
);
