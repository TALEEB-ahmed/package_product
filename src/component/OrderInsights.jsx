import { products } from "../data/products";

function getOrderCounts(orders) {
  return {
    orders: orders.length,
    sold: orders.filter((order) => order.sold === true && order.cansel !== true).length,
  };
}

function ColumnChart({ data, colors, label }) {
  const maxValue = Math.max(
    1,
    ...data.flatMap((item) => [item.orders, item.sold]),
  );

  return (
    <div role="img" aria-label={label}>
      <div className="mb-3 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className={`h-3 w-3 rounded-sm ${colors.orders}`} />
          الطلبات
        </span>
        <span className="inline-flex items-center gap-2">
          <span className={`h-3 w-3 rounded-sm ${colors.sold}`} />
          تم البيع
        </span>
      </div>
      <div className="flex h-64 items-end border-b border-l border-slate-300 px-2 pb-2">
        {data.map((item) => (
          <div key={item.name} className="flex h-full min-w-0 flex-1 flex-col justify-end">
            <div className="flex min-h-0 flex-1 items-end justify-center gap-2">
              {["orders", "sold"].map((key) => {
                const value = item[key];
                const height = value === 0
                  ? 0
                  : Math.max(3, (value / maxValue) * 75);

                return (
                  <div
                    key={key}
                    className="flex h-[85%] w-[35%] max-w-10 flex-col items-center justify-end"
                    title={`${key === "orders" ? "الطلبات" : "تم البيع"}: ${value}`}
                  >
                    <span className="mb-1 text-xs font-semibold tabular-nums text-slate-600">
                      {value}
                    </span>
                    <div
                      className={`w-full rounded-t-md ${colors[key]}`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                );
              })}
            </div>
            <span className="mt-2 h-8 text-center text-xs font-medium text-slate-600">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrderInsights({ orders }) {
  const offers = products.map((product) => {
    const matchingOrders = orders.filter(
      (order) => order.product_name?.trim() === product.name,
    );

    return {
      name: `${product.quantity} لعبة`,
      ...getOrderCounts(matchingOrders),
    };
  });

  const deliveryMethods = [
    { key: "home", name: "إلى المنزل" },
    { key: "office", name: "مكتب التوصيل" },
  ].map((method) => {
    const matchingOrders = orders.filter(
      (order) => order.delivery_type === method.key,
    );

    return {
      name: method.name,
      ...getOrderCounts(matchingOrders),
    };
  });

  return (
    <section
      className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-300/40 sm:p-6"
      dir="rtl"
    >
      <header className="mb-5">
        <h2 className="text-xl font-extrabold text-slate-900">
          مخططات الطلبات والمبيعات
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          مقارنة عدد الطلبات والمبيعات حسب العرض وطريقة التوصيل
        </p>
      </header>

      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <article className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
          <h3 className="mb-3 font-bold text-slate-800">حسب العرض</h3>
          <ColumnChart
            data={offers}
            colors={{ orders: "bg-blue-500", sold: "bg-emerald-500" }}
            label="عدد الطلبات والمبيعات حسب العرض"
          />
        </article>

        <article className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4">
          <h3 className="mb-3 font-bold text-slate-800">حسب طريقة التوصيل</h3>
          <ColumnChart
            data={deliveryMethods}
            colors={{ orders: "bg-violet-500", sold: "bg-amber-500" }}
            label="عدد الطلبات والمبيعات حسب طريقة التوصيل"
          />
        </article>
      </div>

      {orders.length === 0 && (
        <p className="mt-4 text-center text-sm text-slate-500">
          لا توجد طلبات لعرضها بعد.
        </p>
      )}
    </section>
  );
}
