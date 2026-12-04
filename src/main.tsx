import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import CaptureSelfieTrack from "./CaptureSelfieTrack";

// The old RA form (v1) is the whole site and lives at /ra-form, e.g. /ra-form?step=live-selfie.
// Any other address (/, old /ra-form1 links) opens it there, keeping ?step=.
if (window.location.pathname !== "/ra-form") {
  window.history.replaceState(null, "", "/ra-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CaptureSelfieTrack />
  </React.StrictMode>,
);
