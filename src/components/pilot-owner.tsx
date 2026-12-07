import { ArrowRight, CalendarDays, Check, Clock3, LogOut, Pause, Play, Store } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { BrandSplitFlap } from "@/components/brand-split-flap";
import ownerPalette from "@/assets/bwaqto/owner-palette.json";
import icon from "@/assets/bwaqto/icon.svg";
import arabicWordmark from "@/assets/bwaqto/arabic-flow-study.svg";
import latinWordmark from "@/assets/bwaqto/bwaqto.svg";
import type { Appointment } from "@/lib/demo-data";
import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { availableSlots } from "@/lib/scheduling";
import { useDemo } from "@/lib/store";
import "./pilot-owner.css";

const ownerColors = {
  "--po-blue": ownerPalette.brand,
  "--po-on-brand": ownerPalette.onBrand,
  "--po-surface": ownerPalette.surface,
} as CSSProperties;

const SESSION_KEY = "bwaqto.pilot.owner.demo-entry";

function BrandLockup({ welcome, paused }: { welcome: boolean; paused: boolean }) {
  return (
    <div className="po-lockup" role="img" aria-label="بِ وقتو · bwaqto" dir="ltr">
      <img className="po-lockup__icon" src={icon} alt="" />
      {welcome ? (
        <div className="po-lockup__latin">
          <BrandSplitFlap compact paused={paused} />
        </div>
      ) : (
        <img className="po-lockup__latin" src={latinWordmark} alt="" />
      )}
      <span className="po-lockup__divider" aria-hidden="true" />
      <img className="po-lockup__arabic" src={arabicWordmark} alt="" />
    </div>
  );
}

function RequestRow({ booking, onConfirm }: { booking: Appointment; onConfirm: () => void }) {
  const { lang, tv, t } = useI18n();
  const { employees, services, appointments, decideBooking } = useDemo();
  const ar = lang === "ar";
  const service = services.find((item) => item.id === booking.serviceId);
  const bookedProfessional = employees.find((item) => item.id === booking.employeeId);
  const pending = booking.status === "pending";
  const [selected, setSelected] = useState("");
  const [error, setError] = useState<"slot_taken" | "employee_required" | null>(null);
  const professionals =
    service && pending
      ? employees.filter(
          (person) =>
            person.serviceIds.includes(service.id) &&
            (booking.employeeId === "any" || person.id === booking.employeeId) &&
            availableSlots(
              person,
              service,
              booking.date,
              appointments.filter((item) => item.id !== booking.id),
              services,
            ).includes(booking.time),
        )
      : [];
  const professionalId = professionals.some((person) => person.id === selected)
    ? selected
    : professionals[0]?.id;

  function approve() {
    if (!professionalId || !pending) return;
    const result = decideBooking(booking.id, { type: "approve", employeeId: professionalId });
    if (!result.ok) {
      setError(result.reason === "employee_required" ? "employee_required" : "slot_taken");
      return;
    }
    onConfirm();
  }

  return (
    <article className="po-request" data-booking-id={booking.id} aria-label={booking.customerName}>
      <div className="po-request__customer">
        <h3>
          <bdi>{booking.customerName}</bdi>
        </h3>
        <p>{service ? tv(service.name) : t("service")}</p>
      </div>
      <div className="po-request__details">
        <span>
          <CalendarDays size={15} />
          {formatDate(booking.date, lang)}
        </span>
        <span>
          <Clock3 size={15} />
          <bdi>{formatTime(booking.time, lang)}</bdi>
        </span>
        {booking.employeeId !== "any" && bookedProfessional && (
          <small>{tv(bookedProfessional.name)}</small>
        )}
      </div>
      <div className="po-request__decision">
        {pending && booking.employeeId === "any" && professionals.length > 0 && (
          <label>
            {t("professional")}
            <select value={professionalId} onChange={(event) => setSelected(event.target.value)}>
              {professionals.map((person) => (
                <option key={person.id} value={person.id}>
                  {tv(person.name)}
                </option>
              ))}
            </select>
          </label>
        )}
        {pending ? (
          <>
            <button className="po-approve" disabled={!professionalId} onClick={approve}>
              <Check size={16} />
              {ar ? "تأكيد الموعد" : "Confirm appointment"}
            </button>
            {(!professionalId || error) && (
              <small role="status">
                {error === "slot_taken"
                  ? t("slot_taken")
                  : ar
                    ? "لا يوجد اختصاصي متاح في هذا الوقت."
                    : "No professional is available at this time."}
              </small>
            )}
          </>
        ) : (
          <span className="po-confirmed">
            <Check size={15} />
            {ar ? "مؤكد" : "Confirmed"}
          </span>
        )}
      </div>
    </article>
  );
}

export default function PilotOwner() {
  const { lang, tv } = useI18n();
  const { salon, appointments } = useDemo();
  const ar = lang === "ar";
  const [entered, setEntered] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const motionLabel = motionPaused
    ? ar
      ? "استئناف الحركة"
      : "Resume motion"
    : ar
      ? "إيقاف الحركة مؤقتًا"
      : "Pause motion";
  const [filter, setFilter] = useState<"pending" | "approved">("pending");
  const [confirmedName, setConfirmedName] = useState("");

  useEffect(() => {
    setEntered(window.sessionStorage.getItem(SESSION_KEY) === "open");
  }, []);

  function changeSession(next: boolean) {
    if (next) window.sessionStorage.setItem(SESSION_KEY, "open");
    else window.sessionStorage.removeItem(SESSION_KEY);
    setEntered(next);
    setFilter("pending");
    setConfirmedName("");
  }

  const pending = appointments.filter((item) => item.status === "pending");
  const approved = appointments.filter((item) => item.status === "approved");
  const visible = (filter === "pending" ? pending : approved).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );

  return (
    <section className="pilot-owner" data-testid="pilot-owner" style={ownerColors}>
      <div className="po-topline">
        <BrandLockup welcome={!entered} paused={motionPaused} />
        {!entered && (
          <button
            type="button"
            className="po-topline-action po-welcome-motion"
            aria-label={motionLabel}
            onClick={() => setMotionPaused((paused) => !paused)}
          >
            {motionPaused ? (
              <Play size={16} aria-hidden="true" />
            ) : (
              <Pause size={16} aria-hidden="true" />
            )}
            <span>{motionLabel}</span>
          </button>
        )}
        {entered && (
          <button onClick={() => changeSession(false)} className="po-topline-action">
            <LogOut size={16} />
            {ar ? "خروج" : "Sign out"}
          </button>
        )}
      </div>
      {entered ? (
        <div className="po-desk">
          <div className="po-workspace-name">
            <Store size={16} />
            {tv(salon.name)}
          </div>
          <h1>{ar ? "طلبات المواعيد" : "Appointment requests"}</h1>
          <div
            className="po-filters"
            role="group"
            aria-label={ar ? "حالة المواعيد" : "Appointment status"}
          >
            <button
              aria-pressed={filter === "pending"}
              onClick={() => {
                setFilter("pending");
                setConfirmedName("");
              }}
            >
              {ar ? "قيد الموافقة" : "Pending approval"}{" "}
              <span>{formatNumber(pending.length, lang)}</span>
            </button>
            <button
              aria-pressed={filter === "approved"}
              onClick={() => {
                setFilter("approved");
                setConfirmedName("");
              }}
            >
              {ar ? "مؤكدة" : "Confirmed"} <span>{formatNumber(approved.length, lang)}</span>
            </button>
          </div>
          <p className="po-feedback" role="status">
            {confirmedName && (
              <>
                <Check size={16} />
                {ar ? "تمّ تأكيد الموعد." : "Appointment confirmed."} <bdi>{confirmedName}</bdi>
              </>
            )}
          </p>
          <div className="po-list">
            {visible.map((item) => (
              <RequestRow
                key={item.id}
                booking={item}
                onConfirm={() => setConfirmedName(item.customerName)}
              />
            ))}
            {visible.length === 0 && (
              <p className="po-empty">
                {filter === "pending"
                  ? ar
                    ? "لا توجد طلبات بانتظار الموافقة."
                    : "No requests are waiting for approval."
                  : ar
                    ? "لا توجد مواعيد مؤكدة بعد."
                    : "No appointments have been confirmed yet."}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="po-entry">
          <div className="po-entry__copy">
            <h1>{ar ? "مساحة الإدارة" : "Management workspace"}</h1>
            <p>
              {ar
                ? "راجع طلبات المواعيد وأكّدها لفريقك."
                : "Review appointment requests and confirm them for your team."}
            </p>
            <div className="po-business">
              <span className="po-business__initials" dir="ltr">
                {salon.initials}
              </span>
              <div>
                <strong>{tv(salon.name)}</strong>
                <small>{tv(salon.address)}</small>
              </div>
            </div>
            <button className="po-enter" onClick={() => changeSession(true)}>
              {ar ? "الدخول إلى مساحة العرض" : "Enter demo workspace"} <ArrowRight size={18} />
            </button>
          </div>
          <div className="po-proof">
            <img
              className="po-proof__hero"
              src={icon}
              alt={
                ar
                  ? "رمز بِ وقتو: حرف الباء وساعة رملية"
                  : "bwaqto icon: Arabic baa over an hourglass"
              }
            />
            <div className="po-proof__sizes" aria-label={ar ? "أحجام الأيقونة" : "App icon sizes"}>
              {[32, 48].map((size) => (
                <div key={size}>
                  <img src={icon} alt="" width={size} height={size} />
                  <small>
                    {formatNumber(size, lang)} {ar ? "بكسل" : "px"}
                    {size === 32 && (ar ? " كحدّ أدنى" : " minimum")}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
