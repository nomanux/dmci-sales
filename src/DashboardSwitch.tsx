import { useNavigation, type Screen } from "./NavigationContext";

/** "Dashboard / Dashboard 2" switch shown at the top of both dashboards. */
const PAGES: { screen: Screen; label: string }[] = [
  { screen: "dashboard", label: "Dashboard" },
  { screen: "dashboard2", label: "Dashboard 2" },
];

export default function DashboardSwitch({ current }: { current: Screen }) {
  const { navigate } = useNavigation();
  return (
    <div role="group" aria-label="Dashboard view" className="inline-flex rounded-lg bg-gray-100 p-0.5">
      {PAGES.map((p) => (
        <button
          key={p.screen}
          type="button"
          aria-pressed={p.screen === current}
          onClick={() => navigate({ screen: p.screen })}
          className={`cursor-pointer rounded-md border-0 px-3 py-1.5 text-xs font-semibold ${
            p.screen === current ? "bg-white text-primary-500 shadow-sm" : "bg-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
