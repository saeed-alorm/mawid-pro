import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  MapPin,
  Scissors,
} from "lucide-react";
import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import {
  availableSlots,
  BLOCKING_STATUSES,
  bookingAvailability,
  nextDays,
  toMinutes,
} from "@/lib/scheduling";
import { useDemo } from "@/lib/store";
import "./pilot-customer.css";

// This isolated pilot uses a fictional identity and never asks for contact details.
const PILOT_GUEST_PHONE = "pilot-demo-guest";
const guestName = { en: "Nour Haddad", ar: "نور حداد" };

export default function PilotCustomer() {
  const { ready, salon, employees, services, appointments, createBooking, signIn } = useDemo();
  const { lang, dir, t, tv } = useI18n();
  const copy = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [chosenView, setView] = useState<"book" | "visits" | null>(null);
  const [serviceId, setServiceId] = useState("");
  const [dateChoice, setDateChoice] = useState("");
  const [timeChoice, setTimeChoice] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState("");
  const submissionInFlight = useRef(false);
  const visitsHeading = useRef<HTMLHeadingElement>(null);
  const ownVisits = useMemo(
    () =>
      appointments
        .filter((item) => item.phone === PILOT_GUEST_PHONE)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [appointments],
  );
  const view = chosenView ?? (ownVisits.length ? "visits" : "book");
  const tenantServices = useMemo(
    () =>
      services.filter(
        (item) =>
          item.salonId === salon.id &&
          employees.some((employee) => employee.active && employee.serviceIds.includes(item.id)),
      ),
    [employees, salon.id, services],
  );
  const service = tenantServices.find((item) => item.id === serviceId) ?? tenantServices[0];
  const team = useMemo(
    () =>
      employees.filter(
        (employee) => employee.active && service && employee.serviceIds.includes(service.id),
      ),
    [employees, service],
  );
  const dates = useMemo(() => {
    if (!service) return [];
    const visits = ownVisits
      .filter((item) => BLOCKING_STATUSES.includes(item.status))
      .map((item) => {
        const start = toMinutes(item.time);
        const duration =
          services.find((candidate) => candidate.id === item.serviceId)?.duration ?? 30;
        return { date: item.date, start, end: start + duration };
      });
    return bookingAvailability(team, service, nextDays(14), appointments, services).map((item) => {
      const slots = item.slots.filter((time) => {
        const start = toMinutes(time);
        return !visits.some(
          (visit) =>
            visit.date === item.date && start < visit.end && start + service.duration > visit.start,
        );
      });
      return { ...item, slots, available: slots.length > 0 };
    });
  }, [appointments, ownVisits, service, services, team]);
  const day =
    dates.find((item) => item.date === dateChoice && item.available) ??
    dates.find((item) => item.available);
  const selectedTime = day?.slots.includes(timeChoice) ? timeChoice : "";
  const times = showAll ? day?.slots : day?.slots.slice(0, 6);
  const isCedar = salon.id === "cedar-steel";

  function chooseService(id: string) {
    setServiceId(id);
    setTimeChoice("");
    setShowAll(false);
    setError("");
  }

  function startBooking() {
    submissionInFlight.current = false;
    setTimeChoice("");
    setError("");
    setView("book");
  }

  function requestVisit(event: FormEvent) {
    event.preventDefault();
    if (submissionInFlight.current || !ready || !isCedar || !service || !day || !selectedTime)
      return;
    const employee = team.find((member) =>
      availableSlots(member, service, day.date, appointments, services).includes(selectedTime),
    );
    if (!employee) {
      setTimeChoice("");
      setError(
        copy(
          "That time just became unavailable. Choose another time.",
          "لم يعد هذا الوقت متاحاً. اختَر وقتاً آخر.",
        ),
      );
      return;
    }
    submissionInFlight.current = true;
    createBooking({
      employeeId: employee.id,
      serviceId: service.id,
      date: day.date,
      time: selectedTime,
      customerName: guestName.en,
      phone: PILOT_GUEST_PHONE,
    });
    signIn(PILOT_GUEST_PHONE, guestName.en);
    setView("visits");
    requestAnimationFrame(() => visitsHeading.current?.focus());
  }

  return (
    <div className="cedar-pilot" dir={dir}>
      <header className="cedar-hero">
        <img className="cedar-hero-photo" src={salon.cover} alt="" />
        <div className="cedar-hero-ink" />
        <div className="cedar-hero-content">
          <span className="cedar-hero-location">
            <MapPin size={15} aria-hidden="true" />
            {copy("Mar Mikhael, Beirut", "مار مخايل، بيروت")}
          </span>
          <h1>{tv(salon.name)}</h1>
          <p>{tv(salon.kind)}</p>
        </div>
      </header>
      <div className="cedar-inner">
        <nav className="cedar-nav" aria-label={copy("Customer pages", "صفحات الزبون")}>
          <button
            type="button"
            onClick={() => {
              if (view !== "book") startBooking();
            }}
            aria-current={view === "book" ? "page" : undefined}
          >
            {copy("Book a visit", "احجز زيارة")}
          </button>
          <button
            type="button"
            onClick={() => setView("visits")}
            aria-current={view === "visits" ? "page" : undefined}
          >
            {copy("My appointments", "مواعيدي")}
            {ownVisits.length > 0 && (
              <span className="cedar-count">{formatNumber(ownVisits.length, lang)}</span>
            )}
          </button>
        </nav>
        {view === "book" ? (
          <form onSubmit={requestVisit} className="cedar-form">
            <section className="cedar-services">
              <h2>{copy("Choose a service", "اختر خدمة")}</h2>
              <div
                className="cedar-service-list"
                role="group"
                aria-label={copy("Services", "الخدمات")}
              >
                {tenantServices.map((item) => (
                  <button
                    className="cedar-service"
                    type="button"
                    key={item.id}
                    aria-pressed={item.id === service?.id}
                    onClick={() => chooseService(item.id)}
                  >
                    <span>
                      <strong>{tv(item.name)}</strong>
                      <small>
                        {formatNumber(item.duration, lang)} {t("minutes")}
                      </small>
                    </span>
                    <span className="cedar-radio" aria-hidden="true">
                      {item.id === service?.id && <Check size={12} strokeWidth={3} />}
                    </span>
                  </button>
                ))}
              </div>
              {service && <p className="cedar-description">{tv(service.description)}</p>}
            </section>
            <section className="cedar-availability">
              <h2>{copy("Pick a time", "اختر وقتاً")}</h2>
              {day ? (
                <>
                  <label className="cedar-label" htmlFor="cedar-date">
                    {copy("Date", "التاريخ")}
                  </label>
                  <div className="cedar-date">
                    <CalendarDays size={17} aria-hidden="true" />
                    <select
                      id="cedar-date"
                      value={day.date}
                      onChange={(event) => {
                        setDateChoice(event.target.value);
                        setTimeChoice("");
                        setShowAll(false);
                        setError("");
                      }}
                    >
                      {dates.map((date) => (
                        <option key={date.date} value={date.date} disabled={!date.available}>
                          {formatDate(date.date, lang)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} aria-hidden="true" />
                  </div>
                  <p className="cedar-label">
                    {copy("Available times · Beirut", "الأوقات المتاحة · توقيت بيروت")}
                  </p>
                  <div
                    className="cedar-times"
                    role="group"
                    aria-label={copy("Available times", "الأوقات المتاحة")}
                  >
                    {times?.map((time) => (
                      <button
                        key={time}
                        type="button"
                        aria-pressed={time === selectedTime}
                        onClick={() => {
                          setTimeChoice(time);
                          setError("");
                        }}
                      >
                        <bdi>{formatTime(time, lang)}</bdi>
                      </button>
                    ))}
                  </div>
                  {!showAll && day.slots.length > 6 && (
                    <button
                      className="cedar-text-action"
                      type="button"
                      onClick={() => setShowAll(true)}
                    >
                      {copy("Show all times", "عرض كل الأوقات")}
                    </button>
                  )}
                </>
              ) : (
                <p className="cedar-muted">
                  {copy(
                    "No times are available in the next two weeks for this service.",
                    "لا تتوفّر أوقات لهذه الخدمة خلال الأسبوعين القادمين.",
                  )}
                </p>
              )}
              <div className="cedar-action">
                <p>
                  {copy("Demo guest", "الزبون التجريبي")} · <strong>{tv(guestName)}</strong>
                </p>
                <button
                  className="cedar-primary"
                  type="submit"
                  disabled={!ready || !isCedar || !selectedTime}
                >
                  {copy("Request appointment", "طلب موعد")}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <small>
                  {copy(
                    "The shop will review your request before confirming.",
                    "يراجع الصالون طلبك قبل تأكيد الموعد.",
                  )}
                </small>
                {error && (
                  <p className="cedar-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            </section>
          </form>
        ) : (
          <section className="cedar-visits" aria-labelledby="cedar-visits-heading">
            <h2 id="cedar-visits-heading" tabIndex={-1} ref={visitsHeading}>
              {copy("My appointments", "مواعيدي")}
            </h2>
            <div aria-live="polite" aria-relevant="additions text">
              {ownVisits.length === 0 ? (
                <p className="cedar-muted">
                  {copy("Your appointment requests will appear here.", "تظهر طلبات مواعيدك هنا.")}
                </p>
              ) : (
                ownVisits.map((visit) => {
                  const confirmed = visit.status === "approved";
                  const pending = visit.status === "pending";
                  const visitService = services.find((item) => item.id === visit.serviceId);
                  const member = employees.find((item) => item.id === visit.employeeId);
                  return (
                    <article className="cedar-visit" key={visit.id}>
                      <div className="cedar-visit-row">
                        <h3>{tv(visitService?.name)}</h3>
                        <span className="cedar-status" data-status={visit.status}>
                          {confirmed ? <Check size={14} /> : <Clock3 size={14} />}
                          {confirmed
                            ? copy("Confirmed", "مؤكد")
                            : t(pending ? "status_pending_short" : `status_${visit.status}`)}
                        </span>
                      </div>
                      <p className="cedar-visit-detail">
                        <CalendarDays size={15} aria-hidden="true" />
                        {formatDate(visit.date, lang)} · <bdi>{formatTime(visit.time, lang)}</bdi>
                      </p>
                      {member && (
                        <p className="cedar-visit-detail">
                          <Scissors size={15} aria-hidden="true" />
                          {tv(member.name)}
                        </p>
                      )}
                      {pending && (
                        <p className="cedar-visit-note">
                          {copy(
                            "The shop has your request. Check here for confirmation.",
                            "وصل طلبك إلى الصالون. تابع تأكيد موعدك هنا.",
                          )}
                        </p>
                      )}
                      {confirmed && (
                        <p className="cedar-visit-note">
                          {copy("The shop has confirmed your appointment.", "أكّد الصالون موعدك.")}
                        </p>
                      )}
                    </article>
                  );
                })
              )}
            </div>
            <button className="cedar-text-action" type="button" onClick={startBooking}>
              {copy("Book a visit", "احجز زيارة")} <ArrowRight size={15} aria-hidden="true" />
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
