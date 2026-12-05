import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import ReservationPage from "./reservation/apply/ReservationPage";

// TIS related RA old: only the TIS-dependent RA form, at /ra-form (e.g. /ra-form?step=live-selfie).
// Any other address (/, old /tis-form links) opens it too, keeping ?step=.
if (window.location.pathname.replace(/\/+$/, "") !== "/ra-form") {
  window.history.replaceState(null, "", "/ra-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ReservationPage />
  </React.StrictMode>,
);
