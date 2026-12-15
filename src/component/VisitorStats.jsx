import { useEffect, useState } from "react";
import { RefreshCw, Users } from "lucide-react";
import { supabase } from "../supabaseClient";

async function fetchVisitorCount() {
  try {
    const { data, error } = await supabase
      .from("site_stats")
      .select("total_visits")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error("Error fetching visitors:", error.message);
      const errorMessage =
        error.code === "42P01"
          ? "جدول إحصائيات الزوار site_stats غير موجود في قاعدة البيانات."
          : error.code === "42703"
            ? "عمود total_visits أو id غير موجود في جدول site_stats."
            : error.code === "42501"
              ? "لا توجد صلاحية لقراءة إحصائيات الزوار. تحقق من سياسة SELECT في Supabase."
              : `تعذر تحميل عدد الزوار: ${error.message}`;
      return { visitors: null, errorMessage };
    }

    if (!data) {
      return {
        visitors: null,
        errorMessage:
          "لم يتم العثور على سجل إحصائيات بالمعرّف 1. أضف هذا السجل وتأكد من سماح سياسة SELECT بقراءته.",
      };
    }

    const totalVisits =
      data?.total_visits == null ? NaN : Number(data.total_visits);
    if (!Number.isSafeInteger(totalVisits) || totalVisits < 0) {
      console.error("Invalid total_visits value returned from Supabase.");
      return { visitors: null, errorMessage: "قيمة عدد الزوار غير صالحة." };
    }

    return { visitors: totalVisits, errorMessage: "" };
  } catch (fetchError) {
    console.error("Visitor stats request failed:", fetchError);
    return {
      visitors: null,
      errorMessage: `تعذر الاتصال بإحصائيات الزوار: ${fetchError.message}`,
    };
  }
}

function VisitorStats() {
  const [visitors, setVisitors] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadVisitors() {
      const result = await fetchVisitorCount();
      if (!active) return;

      setVisitors(result.visitors);
      setErrorMessage(result.errorMessage);
      setLoading(false);
    }

    loadVisitors();
    return () => {
      active = false;
    };
  }, []);

  async function refreshVisitors() {
    setLoading(true);
    setErrorMessage("");
    const result = await fetchVisitorCount();
    setVisitors(result.visitors);
    setErrorMessage(result.errorMessage);
    setLoading(false);
  }

  return (
    <section
      className="relative w-full overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-white to-emerald-50 p-5 text-right shadow-xl shadow-emerald-900/5 sm:p-8"
      aria-labelledby="visitor-stats-heading"
      aria-live="polite"
    >
      <div className="absolute -left-12 -top-16 h-40 w-40 rounded-full bg-emerald-200/30 blur-3xl" />
      <div className="absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-teal-100/50 blur-3xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl border border-emerald-100 bg-white p-4 text-emerald-700 shadow-sm shadow-emerald-900/5">
            <Users size={26} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="visitor-stats-heading" className="text-base font-bold text-slate-800 sm:text-lg">
                إحصائيات زوار الموقع
              </h2>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                إجمالي الزيارات
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              نظرة سريعة على عدد مرات زيارة متجرك
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-emerald-100 pt-5 sm:min-w-56 sm:border-r sm:border-t-0 sm:pr-8 sm:pt-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500">
            إجمالي الزيارات
          </p>
          <p className="text-4xl font-black tabular-nums tracking-tight text-slate-900 sm:text-5xl">
            {loading
              ? "..."
              : visitors === null
                ? "—"
                : visitors.toLocaleString("ar-DZ")}
          </p>
        </div>
      </div>

      {errorMessage && (
        <p className="relative mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 pt-4">
        <p className="text-xs text-slate-400">
          يتم جلب الرقم مباشرة من قاعدة البيانات
        </p>
        <button
          type="button"
          onClick={refreshVisitors}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-bold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          {loading ? "جارٍ التحديث..." : "تحديث الإحصائيات"}
        </button>
      </div>
    </section>
  );
}

export default VisitorStats;