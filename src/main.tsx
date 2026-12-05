import * as React from "react";
import * as ReactDOM from "react-dom/client";
import "./tailwind.css";
import "./disabled-row.css";
import TISForm from "./tis/TISForm";
import ReservationPage from "./reservation/apply/ReservationPage";

// TIS old: the TIS form at /tis-form (e.g. /tis-form?step=household-and-vehicles)
// and the TIS-dependent RA form at /ra-form (e.g. /ra-form?step=live-selfie).
// Any other address opens the TIS form, keeping ?step=.
const path = window.location.pathname.replace(/\/+$/, "");
const isRa = path === "/ra-form";
if (!isRa && path !== "/tis-form") {
  window.history.replaceState(null, "", "/tis-form" + window.location.search);
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>{isRa ? <ReservationPage /> : <TISForm />}</React.StrictMode>,
);
