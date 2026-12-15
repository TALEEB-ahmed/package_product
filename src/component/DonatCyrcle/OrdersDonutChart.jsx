
import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  ShoppingBag,
} from "lucide-react";
import { supabase } from "../../supabaseClient";

const statistics = [
  {
    key: "completed",
    name: "مكتمل",
    description: "طلبات مكتملة بنجاح",
    icon: CheckCircle,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
    hover: "hover:bg-emerald-400/20 hover:border-emerald-400/40",
  },
  {
    key: "sold",
    name: "تم البيع",
    description: "الطلبات التي تم بيعها",
    icon: ShoppingBag,
    color: "text-amber-300",
    bg: "bg-amber-400/10",
    border: "border-amber-400/20",
    hover: "hover:bg-amber-400/20 hover:border-amber-400/40",
  },
  {
    key: "cancelled",
    name: "ملغي",
    description: "الطلبات الملغاة",
    icon: XCircle,
    color: "text-red-300",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    hover: "hover:bg-red-500/20 hover:border-red-500/40",
  },
];

export default function OrdersStatistics() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrderStatistics() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("order-p1")
        .select("status, sold, cansel");

      if (fetchError) {
        console.error("Error fetching order statistics:", fetchError.message);
        setError("Unable to load order statistics.");
      } else {
        setOrders(data ?? []);
      }

      setLoading(false);
    }

    fetchOrderStatistics();
  }, []);

  const counts = {
    completed: 0,
    sold: 0,
    cancelled: 0,
  };

  orders.forEach((order) => {
    const status = String(order.status ?? "").trim().toLowerCase();

    if (order.cansel === true) {
      counts.cancelled++;
    } else if (order.sold === true) {
      counts.sold++;
    } else if (status === "completed") {
      counts.completed++;
    }
  });

  return (
    <section className="w-full space-y-5 text-slate-800">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-red-600">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            ملخص الطلبات
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            تابع إحصائيات الطلبات وحالتها
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <ShoppingBag size={18} className="text-slate-500" />
          <span className="text-sm font-semibold text-slate-600">
            {loading ? "..." : orders.length} طلب
          </span>
          
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statistics.map((item) => {
          const Icon = item.icon;
          const count = counts[item.key];

          return (
            <div
              key={item.name}
              className={`
                rounded-xl border ${item.border} ${item.bg}
                bg-white pb-5 text-center shadow-lg shadow-slate-200/60
                transition-all duration-300 ease-out
                hover:-translate-y-1.5 hover:shadow-lg
                ${item.hover}
              `}
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={23} className={item.color} />
                </div>
              </div>

              <div className="mt-5">
                <p className="text-sm font-medium text-slate-600">
                  {item.name}
                </p>

                <h3 className="mt-1 text-3xl font-bold text-slate-900">
                  {loading ? "..." : count}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
