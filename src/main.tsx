import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import RAFormV4 from "./RAFormV4";

// The form is the whole site and lives at /ra-form, e.g. /ra-form?step=additional-documents.
// Any other address (/, old /ra-form4 links) opens it there, keeping ?step=.
if (window.location.pathname !== "/ra-form") {
  window.history.replaceState(null, "", "/ra-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RAFormV4 />
  </React.StrictMode>,
);
