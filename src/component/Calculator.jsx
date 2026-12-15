import { useEffect, useMemo, useState } from "react";
import { BarChart3, PackageCheck, RefreshCw } from "lucide-react";
import { supabase } from "../supabaseClient";
import { products as orderProducts } from "../data/products";

const products = orderProducts.map((product) => ({
  ...product,
  badgeColor:
    product.id === 1
      ? "from-amber-500 to-orange-600"
      : product.id === 2
        ? "from-blue-500 to-indigo-600"
        : "from-emerald-500 to-teal-600",
}));

const formatDA = (val) => `${new Intl.NumberFormat("fr-DZ").format(val)} دج`;

export default function Calculator() {
  const [orders, setOrders] = useState([]);
  const [sharedCost, setSharedCost] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  async function fetchOrdersData() {
    setLoading(true);
    setNotice("");

    const { data, error } = await supabase
      .from("order-p1")
      .select("product_name, sold, cansel");

    if (error) {
      console.error("Fetch error:", error.message);
      setNotice("فشل جلب البيانات من القاعدة.");
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchOrdersData();
  }, []);

  const analysisReport = useMemo(() => {
    const enteredUnitCost = Number(sharedCost);
    const unitCost = Number.isFinite(enteredUnitCost) && enteredUnitCost > 0
      ? enteredUnitCost
      : 0;

    return products.map((item) => {
      const soldOfferCount = orders.filter((o) => {
        const matches = o.product_name?.trim() === item.name.trim();
        const isSold = o.sold === true;
        return matches && isSold && o.cansel !== true;
      }).length;

      const profitPerOffer = item.price - unitCost * item.quantity;
      const totalNetProfit = profitPerOffer * soldOfferCount;

      return {
        ...item,
        soldOfferCount,
        profitPerOffer,
        totalNetProfit,
      };
    });
  }, [orders, sharedCost]);

  // المجاميع الكلية
  const aggregate = useMemo(() => {
    return analysisReport.reduce(
      (acc, curr) => ({
        totalOffers: acc.totalOffers + curr.soldOfferCount,
        totalQty: acc.totalQty + curr.soldOfferCount * curr.quantity,
        totalProfit: acc.totalProfit + curr.totalNetProfit,
      }),
      { totalOffers: 0, totalQty: 0, totalProfit: 0 }
    );
  }, [analysisReport]);

  return (
    <div className="w-full min-w-0" dir="rtl">
      <section className="overflow-hidden rounded-3xl border border-slate-300 bg-slate-100/80 shadow-2xl shadow-slate-300/50">
        <header className="relative overflow-hidden border-b border-emerald-950/20 bg-gradient-to-l from-slate-800 via-emerald-900 to-teal-900 px-5 py-5 sm:px-7">
          <div className="pointer-events-none absolute -left-10 -top-20 h-40 w-40 rounded-full bg-emerald-300/15 blur-3xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-emerald-100">
                <BarChart3 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                  حاسبة الأرباح
                </h2>
                <p className="mt-1 text-sm leading-6 text-emerald-50/80">
                  راجع المنتجات المباعة وصافي أرباحك بسهولة.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchOrdersData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
              تحديث البيانات
            </button>
          </div>
        </header>

        <div className="space-y-6 bg-gradient-to-b from-slate-100/80 to-slate-50 p-4 sm:p-6 lg:p-7">
          {notice && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {notice}
            </div>
          )}

          <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-l from-white to-emerald-50/70 p-4 shadow-sm shadow-emerald-900/5 sm:p-5">
            <label htmlFor="shared-cost" className="block text-sm font-bold text-slate-800">
              تكلفة شراء اللعبة الواحدة
            </label>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              أدخل تكلفة اللعبة الواحدة؛ تُحسب تكلفة العبوة تلقائياً حسب عدد الألعاب فيها.
            </p>
            <div className="mt-3 flex max-w-md items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-100">
              <input
                id="shared-cost"
                type="number"
                inputMode="decimal"
                min="0"
                value={sharedCost}
                onChange={(event) => setSharedCost(event.target.value)}
                placeholder="مثال: 500"
                className="w-full bg-transparent py-3 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
              />
              <span className="mr-3 border-r border-slate-200 pr-3 text-sm font-semibold text-slate-500">
                دج
              </span>
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">الأداء حسب المنتج</h3>
                <p className="mt-1 text-xs text-slate-500">الربح محسوب بعد خصم تكلفة المنتج.</p>
              </div>
              {loading && (
                <span role="status" className="text-xs font-medium text-slate-500">
                  جاري تحميل البيانات...
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {analysisReport.map((offer) => (
                <article
                  key={offer.name}
                  className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-slate-300/60"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-l ${offer.badgeColor}`} />

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-slate-900">{offer.name}</h4>
                      <p className="mt-1 text-xs text-slate-500">سعر العرض الكامل ({offer.quantity} لعبة)</p>
                    </div>
                    <span className={`rounded-xl bg-gradient-to-br ${offer.badgeColor} p-2.5 text-white shadow-sm`}>
                      <PackageCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-4 text-lg font-extrabold text-slate-800">
                    {formatDA(offer.price)}
                  </p>

                  <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-sm text-slate-600">العروض المباعة</span>
                    <span className="text-lg font-extrabold tabular-nums text-slate-900">
                      {loading ? "—" : offer.soldOfferCount}
                    </span>
                  </div>

                  <div className={`mt-4 flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${
                    offer.profitPerOffer >= 0 ? "bg-indigo-50" : "bg-rose-50"
                  }`}>
                    <span className={`text-sm font-medium ${
                      offer.profitPerOffer >= 0 ? "text-indigo-800" : "text-rose-800"
                    }`}>
                      ربح العرض الواحد
                    </span>
                    <span className={`text-base font-extrabold tabular-nums ${
                      offer.profitPerOffer >= 0 ? "text-indigo-700" : "text-rose-700"
                    }`}>
                      {loading ? "—" : formatDA(offer.profitPerOffer)}
                    </span>
                  </div>

                  <div className={`mt-4 flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${
                    offer.totalNetProfit >= 0 ? "bg-emerald-50" : "bg-rose-50"
                  }`}>
                    <span className={`text-sm font-medium ${
                      offer.totalNetProfit >= 0 ? "text-emerald-800" : "text-rose-800"
                    }`}>
                      صافي الربح
                    </span>
                    <span className={`text-base font-extrabold tabular-nums ${
                      offer.totalNetProfit >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}>
                      {loading ? "—" : formatDA(offer.totalNetProfit)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-live="polite">
            <div className="flex items-center gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-100/90 to-white p-5 shadow-sm shadow-indigo-900/5">
              <div className="rounded-xl border border-indigo-200 bg-white/80 p-3 text-indigo-700">
                <PackageCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-slate-500">إجمالي الألعاب المباعة</p>
                <p className="mt-1 text-xl font-extrabold text-slate-900">
                  {loading ? "..." : `${aggregate.totalQty} منتج`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-100/90 to-white p-5 shadow-sm shadow-emerald-900/5">
              <div className="rounded-xl border border-emerald-200 bg-white/80 p-3 text-emerald-700">
                <BarChart3 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-slate-500">إجمالي صافي الأرباح</p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-700">
                  {loading ? "..." : formatDA(aggregate.totalProfit)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}