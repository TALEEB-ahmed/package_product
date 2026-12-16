import { useState , useEffect, useRef} from "react";
import { Phone, MapPin, User, Wallet, CheckCircle2, Truck, Loader2, House, Building2, ChevronDown, Minus, Plus } from "lucide-react";
import { supabase } from "../supabaseClient"; // 👈 1. Import Supabase client
import { originalUnitPrice, products, unitPrice } from "../data/products";

export default function Orderpart() {

  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [wilayas, setWilayas] = useState([]);
  const [wilayaLoadError, setWilayaLoadError] = useState(false);
  const [wilaya, setWilaya] = useState("");
  const [baladia, setBaladia] = useState("");
  const [deliveryType, setDeliveryType] = useState("");

  // UI States
  const [sent, setSent] = useState(false);
  const [submittedName, setSubmittedName] = useState("");
  const [loading, setLoading] = useState(false); // 👈 2. Added missing loading state
  const [errorMsg, setErrorMsg] = useState("");
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia("(max-width: 639px)").matches,
  );

  useEffect(() => {
    let active = true;
    const loadWilayas = () => {
      import("../data/algeriaWilayas")
        .then((module) => {
          if (active) setWilayas(module.wilayas);
        })
        .catch((error) => {
          console.error("Failed to load delivery locations:", error);
          if (active) setWilayaLoadError(true);
        });
    };

    let idleHandle;
    let timeoutHandle;
    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(loadWilayas, { timeout: 2500 });
    } else {
      timeoutHandle = window.setTimeout(loadWilayas, 1200);
    }

    return () => {
      active = false;
      if (idleHandle != null) window.cancelIdleCallback(idleHandle);
      if (timeoutHandle != null) window.clearTimeout(timeoutHandle);
    };
  }, []);

  const selectedWilaya = wilayas.find((item) => item.name === wilaya);
  const baladias = selectedWilaya?.baladias ?? [];
  const selected = products.find((product) => product.quantity === quantity);
  const deliveryPrice = deliveryType
    ? selectedWilaya?.[deliveryType === "home" ? "domicile" : "bureau"]
    : null;
  const trimmedName = fullName.trim();
  const contactIsValid =
    /^\d{10}$/.test(phone) && trimmedName.length >= 2 && trimmedName.length <= 255;
  const locationIsValid = Boolean(wilaya && baladia);
  const deliveryIsValid =
    Boolean(deliveryType) && deliveryPrice != null;
  const currentStep =
    !contactIsValid ? 1 : !locationIsValid ? 2 : !deliveryIsValid ? 3 : 4;
const total =
  selected && deliveryPrice != null
    ? Number(selected.price) + Number(deliveryPrice)
    : null;

  // 👈 3. Updated validation to ensure product selection
  const isValid =
    Boolean(selected) && contactIsValid && locationIsValid && deliveryIsValid;

async function handleSubmit(event) {
  event.preventDefault();
  if (!isValid || loading) return;

  setLoading(true);
  setErrorMsg("");

  const numericTotal = Number(total);
  const eventId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `order_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  try {
    const { error } = await supabase.from("order-p1").insert({
      full_name: trimmedName,
      phone: phone.trim(),
      wilaya,
      baladia,
      delivery_type: deliveryType,
      delivery_price: Number(deliveryPrice),
      product_name: selected.name,
      sold: false,
      cansel: false,
      total_price: numericTotal,
      status: "pending",
    });

    if (error) {
      console.error("Error inserting order:", error.message);
      setErrorMsg("تعذر إرسال الطلب. تحقق من البيانات وحاول مجددًا.");
      return;
    }
  } catch (submitError) {
    console.error("Order submission failed:", submitError);
    setErrorMsg("تعذر الاتصال. تحقق من الإنترنت وحاول مجددًا.");
    return;
  } finally {
    setLoading(false);
  }

  if (typeof window.fbq === "function") {
    try {
      window.fbq(
        "track",
        "Purchase",
        {
          value: numericTotal,
          currency: "DZD",
          content_name: selected.name,
          content_type: "product",
          content_ids: [String(selected.id)],
          contents: [
            {
              id: String(selected.id),
              quantity: selected.quantity,
              item_price: Number(unitPrice),
            },
          ],
          num_items: selected.quantity,
        },
        { eventID: eventId },
      );
    } catch (trackingError) {
      console.warn("Purchase tracking failed:", trackingError);
    }
  }

  setSubmittedName(trimmedName);
  setSent(true);
  setPhone("");
  setFullName("");
  setWilaya("");
  setBaladia("");
  setStreetAddress("");
  setDeliveryType("");
  setQuantity(1);
}

  const containerRef = useRef(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 639px)");
    const updateViewport = () => setIsMobile(mobileQuery.matches);
    updateViewport();
    mobileQuery.addEventListener("change", updateViewport);
    return () => mobileQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    if (
      !isMobile ||
      currentStep < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let cancelled = false;
    import("gsap").then(({ gsap }) => {
      if (cancelled) return;
      const step = containerRef.current?.querySelector(`[data-order-step="${currentStep}"]`);
      if (step) {
        gsap.fromTo(
          step,
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "all",
            onComplete: () => step.scrollIntoView({ behavior: "smooth", block: "nearest" }),
          },
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, [currentStep, isMobile]);

  return (
    <>
    <section
    ref={containerRef}
      id="order"
      className="reveal relative mx-auto w-full overflow-hidden bg-zinc-50 px-3 py-10 sm:px-5 sm:py-14 lg:mb-9"
      dir="rtl"
    >
      <h2 className="relative mb-2 text-center text-2xl font-black text-zinc-950 sm:text-3xl">
        اختر مجموعتك
      </h2>
      <p className="mb-8 text-center text-sm text-zinc-500">اختر الكمية وأكمل معلومات التوصيل</p>

      <div className="mx-auto grid w-full max-w-6xl gap-5 lg:gap-6">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6">
          <h3 className="mb-4 text-base font-bold text-zinc-950 sm:text-lg">المجموعة</h3>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <img
                src={selected.thumbnail}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-20 w-20 shrink-0 rounded-xl bg-zinc-50 object-contain sm:h-24 sm:w-24"
              />
              <div className="min-w-0">
                <p className="font-bold text-zinc-950">مجموعة الألعاب التعليمية</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-2xl font-black text-blue-800 sm:text-3xl">
                    {unitPrice.toLocaleString("fr-DZ")} دج
                  </span>
                  <span className="text-sm font-semibold text-zinc-400 line-through decoration-2">
                    {originalUnitPrice.toLocaleString("fr-DZ")} دج
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-zinc-500">
                  إجمالي المنتجات: {selected.price.toLocaleString("fr-DZ")} دج
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-start">
              <span className="text-sm font-semibold text-zinc-700">الكمية</span>
              <div className="flex h-11 items-center overflow-hidden rounded-lg border border-zinc-300">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  aria-label="تقليل الكمية"
                  className="grid h-11 w-11 place-items-center text-blue-800 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:text-zinc-300"
                >
                  <Minus size={17} aria-hidden="true" />
                </button>
                <output className="grid h-11 min-w-12 place-items-center border-x border-zinc-200 font-bold tabular-nums" aria-live="polite">
                  {quantity}
                </output>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(products.length, current + 1))}
                  disabled={quantity >= products.length}
                  aria-label="زيادة الكمية"
                  className="grid h-11 w-11 place-items-center text-blue-800 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:text-zinc-300"
                >
                  <Plus size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
        

        {/* ============ 2. نموذج الطلب ============ */}
        <form
          onSubmit={handleSubmit}
          aria-labelledby="order-form-title"
          className="grid min-w-0 gap-5 rounded-2xl border-2 border-zinc-300 bg-white p-4 shadow-[0_12px_36px_rgba(0,0,0,.08)] sm:gap-6 sm:p-6 lg:grid-cols-2 lg:p-7"
        >
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-zinc-950 p-4 text-white sm:p-5 lg:col-span-2">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-white text-zinc-950">
              <User size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 id="order-form-title" className="text-base font-bold sm:text-lg">
                أدخل بياناتك
              </h3>
              <p className="mt-1 text-sm text-zinc-300" aria-live="polite">
                الخطوة {currentStep} من 4
              </p>
            </div>
          </div>

          <div className="order-form-step grid gap-5 lg:col-span-2 lg:grid-cols-2" data-order-step="1" data-mobile-visible="true">
          <label className="flex flex-col gap-2 lg:col-span-1">
            <span className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
               رقم الهاتف
            </span>
            <div className="relative">
              <Phone
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                type="tel"
                dir="rtl"
                inputMode="numeric"
                required
                minLength={10}
                maxLength={10}
                pattern="[0-9]{10}"
                title="أدخل رقم هاتف مكوّن من 10 أرقام بالضبط"
                placeholder="0554321650"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="order-input pr-11"
              />
            </div>
          </label>

          <label className="flex flex-col gap-2 lg:col-span-1">
            <span className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
               الاسم الكامل
            </span>
            <div className="relative">
              <User
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                type="text"
                required
                maxLength={255}
                placeholder="محمد أمين"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="order-input pr-11"
              />
            </div>
          </label>
          </div>

          <div className="order-form-step grid gap-5 lg:col-span-2 lg:grid-cols-2" data-order-step="2" data-mobile-visible={!isMobile || contactIsValid}>
          <label className="flex flex-col gap-2 lg:col-span-1">
            <span className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
              الولاية
            </span>
            <div className="relative">
              <MapPin
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <select
                required
                disabled={wilayas.length === 0}
                value={wilaya}
                onChange={(e) => {
                  setWilaya(e.target.value);
                  setBaladia("");
                  setDeliveryType("");
                }}
                className="order-input appearance-none pr-11 pl-10"
              >
                <option value="">
                  {wilayaLoadError
                    ? "تعذر تحميل الولايات"
                    : wilayas.length === 0
                      ? "جاري تحميل الولايات..."
                      : "اختر الولاية"}
                </option>
                {wilayas.map((w) => (
                  <option key={w.name} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            </div>
          </label>

          <label className="flex flex-col gap-2 lg:col-span-1">
            <span className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
               البلدية
            </span>
            <div className="relative">
              <MapPin
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <select
                required
                disabled={!wilaya}
                value={baladia}
                onChange={(e) => setBaladia(e.target.value)}
                className="order-input appearance-none pr-11 pl-10 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400"
              >
                <option value="">
                  {wilaya ? "اختر البلدية" : "اختر الولاية أولاً"}
                </option>
                {baladias.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
            </div>
          </label>
          </div>

          <div className="order-form-step lg:col-span-2" data-order-step="3" data-mobile-visible={!isMobile || (contactIsValid && locationIsValid)}>
            <p className="mb-3 text-sm font-semibold text-zinc-700">
              اختر طريقة التوصيل
            </p>
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              {[
                { type: "home", label: "إلى المنزل", icon: House, price: selectedWilaya?.domicile },
                { type: "office", label: "إلى مكتب التوصيل", icon: Building2, price: selectedWilaya?.bureau },
              ].map((option) => (
                <button
                  key={option.type}
                  type="button"
                  disabled={option.price == null}
                  aria-pressed={deliveryType === option.type}
                  onClick={() => setDeliveryType(option.type)}
                  className={`flex min-h-[4.5rem] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-right transition-all disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400 ${
                    deliveryType === option.type
                      ? "border-blue-800 bg-blue-800 text-white"
                      : "border-zinc-200 bg-white text-zinc-800 hover:border-blue-400 hover:bg-blue-50"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <option.icon size={19} aria-hidden="true" />
                    <span className="font-semibold">{option.label}</span>
                  </span>
                  <span className="shrink-0 text-left">
                    <span className="block font-bold">{option.price == null ? "غير متاح" : `${option.price.toLocaleString("fr-DZ")} دج`}</span>
                    <span className={`mt-1 block text-xs ${deliveryType === option.type ? "text-blue-100" : "text-zinc-500"}`}>رسوم التوصيل</span>
                  </span>
                </button>
              ))}
            </div>
            {selectedWilaya && selectedWilaya.domicile == null && selectedWilaya.bureau == null && (
              <p className="mt-2 text-sm font-semibold text-zinc-600">
                التوصيل غير متاح حاليًا.
              </p>
            )}
          </div>

          <div className="order-form-step grid gap-5 lg:col-span-2" data-order-step="4" data-mobile-visible={!isMobile || (contactIsValid && locationIsValid && deliveryIsValid)}>
          <div>
            <div className="grid gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 text-sm">
                  <span className="flex items-center gap-2 text-zinc-600"><Wallet size={16} aria-hidden="true" /> المجموعة</span>
                  <span className="max-w-[65%] truncate font-semibold text-zinc-900">{selected ? `${selected.quantity} × مجموعة` : "اختر الكمية"}</span>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-3 text-sm">
                  <span className="flex items-center gap-2 text-zinc-600"><Truck size={16} aria-hidden="true" /> التوصيل</span>
                  <span className="font-semibold text-zinc-900">{deliveryPrice == null ? "اختر التوصيل" : `${deliveryPrice.toLocaleString("fr-DZ")} دج`}</span>
                </div>
              </div>
              <div className="flex min-w-48 items-center justify-between gap-3 rounded-lg bg-blue-950 px-4 py-3 text-white sm:min-w-52 sm:flex-col sm:items-start">
                <span className="text-xs font-medium text-blue-100">الإجمالي</span>
                <span className="whitespace-nowrap text-xl font-black sm:text-2xl">{total == null ? "—" : `${total.toLocaleString("fr-DZ")} دج`}</span>
              </div>
            </div>
          </div>
          </div>

          {errorMsg && (
            <p className="text-center text-sm font-semibold text-red-600 lg:col-span-2">
              {errorMsg}
            </p>
          )}

          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={!isValid || loading}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-4 text-base font-bold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 sm:text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  جاري الإرسال...
                </>
              ) : (
                "أرسل طلبي"
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
    {sent && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        onClick={(event) => {
          if (event.target === event.currentTarget) setSent(false);
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-success-title"
          dir="rtl"
          className="w-full max-w-md rounded-3xl border border-pink-100 bg-white p-7 text-center shadow-2xl sm:p-9"
        >
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={38} aria-hidden="true" />
          </div>
          <p className="mb-2 text-sm font-bold text-pink-600">العاب اطفال</p>
          <h2 id="order-success-title" className="mb-3 text-2xl font-extrabold text-rose-950">
            شكرًا يا {submittedName}.
          </h2>
          <p className="mb-7 leading-7 text-rose-800">
            استلمنا طلبك. سنتصل بك للتأكيد.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="w-full rounded-xl bg-black px-6 py-3 font-bold text-white transition-colors hover:bg-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-300"
          >
            متابعة التسوق
          </button>
        </div>
      </div>
    )}
    </>
  );
}