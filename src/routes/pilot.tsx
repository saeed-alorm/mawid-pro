import { createFileRoute, Link } from "@tanstack/react-router";
import { BriefcaseBusiness, Languages, Scissors } from "lucide-react";
import { useEffect } from "react";
import PilotCustomer from "@/components/pilot-customer";
import PilotOwner from "@/components/pilot-owner";
import iconUrl from "@/assets/bwaqto/icon.svg";
import salonIconUrl from "@/assets/bwaqto/cedar-steel.svg";
import { useI18n } from "@/lib/i18n";
import { useDemo } from "@/lib/store";
import { appPath } from "@/lib/navigation";
import pilotCss from "@/components/pilot-shell.css?url";

type PilotView = "owner" | "customer";
const salonId = "cedar-steel";

export const Route = createFileRoute("/pilot")({
  validateSearch: (params: Record<string, unknown>): { view?: PilotView } =>
    params["view"] === "customer" || params["view"] === "owner" ? { view: params["view"] } : {},
  head: ({ match }) => ({
    meta: [
      {
        title:
          match.search.view === "customer"
            ? "Cedar & Steel | Appointments"
            : "بِ وقتو · bwaqto | Owner workspace",
      },
      { name: "theme-color", content: match.search.view === "customer" ? "#39291F" : "#244AC5" },
      {
        name: "description",
        content: "Try the customer booking and owner approval views with fictional appointments.",
      },
    ],
    links: [
      { rel: "stylesheet", href: pilotCss },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: match.search.view === "customer" ? salonIconUrl : iconUrl,
      },
    ],
  }),
  component: Pilot,
});

function Pilot() {
  const view = Route.useSearch().view ?? "owner";
  const { lang, setLang, dir, t } = useI18n();
  const { ready, state, setTenant } = useDemo();
  const ar = lang === "ar";
  useEffect(() => {
    if (ready && state.tenantId !== salonId) setTenant(salonId);
  }, [ready, state.tenantId, setTenant]);
  return (
    <div className="pilot-app" dir={dir} lang={lang}>
      <header className="pilot-switcher">
        <div className="pilot-switcher-inner">
          <span className="pilot-switcher-title">{ar ? "عرض تجريبي" : "Pilot demo"}</span>
          <nav aria-label={ar ? "اختيار الواجهة" : "Demo views"} className="pilot-views">
            <Link
              to="/pilot"
              search={{ view: "owner" }}
              className="pilot-view"
              aria-current={view === "owner" ? "page" : false}
              data-current={view === "owner"}
            >
              <BriefcaseBusiness aria-hidden="true" size={16} />
              {ar ? "واجهة الإدارة" : "Owner view"}
            </Link>
            <Link
              to="/pilot"
              search={{ view: "customer" }}
              className="pilot-view"
              aria-current={view === "customer" ? "page" : false}
              data-current={view === "customer"}
            >
              <Scissors aria-hidden="true" size={16} />
              {ar ? "واجهة العميل" : "Customer view"}
            </Link>
          </nav>
          <button
            type="button"
            className="pilot-language"
            lang={ar ? "en" : "ar"}
            onClick={() => setLang(ar ? "en" : "ar")}
          >
            <Languages aria-hidden="true" size={17} />
            {ar ? "English" : "العربية"}
          </button>
        </div>
      </header>
      <main id="pilot-content">
        {ready && state.tenantId === salonId ? (
          view === "owner" ? (
            <PilotOwner />
          ) : (
            <PilotCustomer />
          )
        ) : (
          <p className="pilot-loading" role="status">
            {t("loading")}
          </p>
        )}
      </main>
      {view === "owner" && (
        <footer className="pilot-footer">
          <a href={appPath("/brand")}>{ar ? "دليل هوية بِ وقتو" : "bwaqto brand guide"}</a>
        </footer>
      )}
    </div>
  );
}
