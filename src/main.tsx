import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import RAFormV4 from "./RAFormV4";

// The form is the whole site: it lives at the root, e.g. /?step=additional-documents.
// Any other address (old /ra-form4 links included) opens it there, keeping ?step=.
if (window.location.pathname !== "/") {
  window.history.replaceState(null, "", "/" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RAFormV4 />
  </React.StrictMode>,
);
