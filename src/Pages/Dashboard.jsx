import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { Trash2, CheckCircle, Loader2 } from "lucide-react";
import OrdersDonutChart from "../component/DonatCyrcle/OrdersDonutChart";
import Calculator from "../component/Calculator.jsx";
import AlertMessage from "../component/AlertMessage";
import ConfirmationDialog from "../component/ConfirmationDialog";
import VisitorStats from "../component/VisitorStats.jsx";

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [alert, setAlert] = useState(null);
  const [dispatchingOrderIds, setDispatchingOrderIds] = useState([]);
  const [deleteConfirm, setDeleteConfirm] = useState({
    isOpen: false,
    id: null, // تم التغيير من uuid إلى id
  });

  async function fetchOrders() {
    setLoading(true);
    setErrorMsg("");

    try {
      const { data, error } = await supabase
        .from("order-p1")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }
      setOrders(data ?? []);
    } catch (fetchError) {
      console.error("Error fetching orders:", fetchError);
      setErrorMsg("تعذر تحميل الطلبات. تحقق من الاتصال والصلاحيات.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function dispatchOrder(id) {
    if (dispatchingOrderIds.includes(id)) return;
    setDispatchingOrderIds((ids) => [...ids, id]);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        setAlert({
          message: "انتهت جلسة تسجيل الدخول. سجّل الخروج ثم ادخل مرة أخرى قبل إرسال الطلب.",
          type: "error",
        });
        return;
      }

      const { data, error } = await supabase.functions.invoke(
        "create-ecotrack-parcel",
        {
          body: { order_id: String(id) },
          headers: { Authorization: `Bearer ${session.access_token}` },
        }
      );

      let responseDetails = data;
      if (error?.context && typeof error.context.json === "function") {
        try {
          responseDetails = await error.context.json();
        } catch {
          responseDetails = data;
        }
      }

      if (error || !responseDetails?.success || !responseDetails.tracking) {
        const fieldErrors = responseDetails?.errors
          ? Object.values(responseDetails.errors).flat().join(" ")
          : "";
        const retryMessage = responseDetails?.retry_after
          ? ` أعد المحاولة بعد ${responseDetails.retry_after} ثانية.`
          : "";
        const stageMessage = responseDetails?.stage
          ? ` (مرحلة الخطأ: ${responseDetails.stage}${responseDetails.upstream_status ? `، HTTP ${responseDetails.upstream_status}` : ""})`
          : "";
        const diagnostic = responseDetails?.diagnostic;
        const returnedFields = Array.isArray(diagnostic?.returned_fields)
          ? diagnostic.returned_fields.filter((field) => typeof field === "string").join(", ")
          : "";
        const availableNames = Array.isArray(diagnostic?.available_commune_names)
          ? diagnostic.available_commune_names.filter((name) => typeof name === "string").join("، ")
          : "";
        const diagnosticMessage = diagnostic
          ? `\nDebug: requested commune=${diagnostic.requested_commune || "unknown"}, mapped commune=${diagnostic.mapped_commune || "not mapped"}, wilaya code=${diagnostic.wilaya_code ?? "unknown"}, returned fields=${returnedFields || "none"}, Ecotrack examples=${availableNames || "none"}`
          : "";

        if (responseDetails?.dispatch_status) {
          setOrders((prevOrders) =>
            prevOrders.map((order) =>
              order.id === id
                ? { ...order, ecotrack_dispatch_status: responseDetails.dispatch_status }
                : order
            )
          );
        }

        setAlert({
          message: `${responseDetails?.error || error?.message || "فشل إرسال الطلب إلى أندرسون."}${fieldErrors ? ` ${fieldErrors}` : ""}${retryMessage}${stageMessage}${diagnosticMessage}`,
          type: "error",
        });
        return;
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === id
            ? {
                ...order,
                status: "completed",
                ecotrack_tracking: responseDetails.tracking,
                ecotrack_dispatch_status: "sent",
              }
            : order
        )
      );
      setAlert({
        message: `تم إرسال الطلب إلى أندرسون. رقم التتبع: ${responseDetails.tracking}`,
        type: "success",
      });
    } catch (dispatchError) {
      console.error("Ecotrack dispatch request failed:", dispatchError);
      setAlert({
        message: "تعذر الاتصال بوظيفة إرسال الطلب إلى أندرسون. تحقق من حالة الطلب في أندرسون قبل أي محاولة أخرى.",
        type: "error",
      });
    } finally {
      setDispatchingOrderIds((ids) => ids.filter((orderId) => orderId !== id));
    }
  }

  // 3. فتح نافذة تأكيد الحذف
  function openDeleteConfirm(id) {
    setDeleteConfirm({ isOpen: true, id });
  }

  // 4. إغلاق نافذة تأكيد الحذف
  function closeDeleteConfirm() {
    setDeleteConfirm({ isOpen: false, id: null });
  }

  // 5. تنفيذ الحذف من قاعدة البيانات
  async function confirmDelete() {
    const id = deleteConfirm.id;
    closeDeleteConfirm();
    if (id == null) return;

    try {
      const { error } = await supabase
        .from("order-p1")
        .delete()
        .eq("id", id);
      if (error) throw error;

      setOrders((prevOrders) => prevOrders.filter((order) => order.id !== id));
    } catch (deleteError) {
      console.error("Error deleting order:", deleteError);
      setAlert({
        message: "تعذر حذف الطلب. حاول مجددًا.",
        type: "error",
      });
    }
  }



  async function updateSoldStatus(id, newSoldStatus) {
    try {
      const { error } = await supabase
        .from("order-p1")
        .update({ sold: newSoldStatus })
        .eq("id", id);
      if (error) throw error;

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === id ? { ...order, sold: newSoldStatus } : order
        )
      );
      setAlert({
        message: newSoldStatus ? "تم تسجيل البيع" : "تم إلغاء البيع",
        type: "success",
      });
    } catch (statusError) {
      console.error("Error updating sold status:", statusError);
      setAlert({ message: "تعذر تحديث حالة البيع.", type: "error" });
    }
  }
async function updateCancelStatus(id, newCancelStatus) {
  try {
    const { error } = await supabase
      .from("order-p1")
      .update({ cansel: newCancelStatus })
      .eq("id", id);
    if (error) throw error;

    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === id ? { ...order, cansel: newCancelStatus } : order
      )
    );
    setAlert({
      message: newCancelStatus ? "تم إلغاء الطلب" : "تم استعادة الطلب",
      type: "success",
    });
  } catch (statusError) {
    console.error("Error updating cancel status:", statusError);
    setAlert({ message: "تعذر تحديث حالة الطلب.", type: "error" });
  }
}
  

  return (
<div className="admin-page mx-auto flex min-h-screen min-w-0 w-full max-w-screen-2xl flex-col items-center justify-center overflow-x-clip bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50/70 px-3 py-4 sm:px-6 sm:py-6 lg:p-8" dir="rtl">      {/* عرض التنبيهات المنبثقة */}
      {alert && (
        <AlertMessage
          message={alert.message}
          type={alert.type}
          onClose={() => setAlert(null)}
        />
      )}

      {/* نافذة تأكيد الحذف */}
      <ConfirmationDialog
        isOpen={deleteConfirm.isOpen}
        title="تأكيد حذف الطلب"
        message="هل أنت متأكد من رغبتك في حذف هذا الطلب؟ سيتم حذفه من قاعدة البيانات بشكل نهائي."
        onConfirm={confirmDelete}
        onCancel={closeDeleteConfirm}
        confirmText="نعم، احذفه"
        cancelText="إلغاء"
        isDangerous={true}
      />

      <div className="relative mb-6 flex w-full flex-col items-center justify-center overflow-hidden
       rounded-2xl border border-emerald-900/20 bg-gradient-to-br from-slate-800 via-emerald-900 to-teal-900 px-5 py-8 text-center shadow-xl shadow-slate-900/15 sm:px-8 sm:py-10">
          
        <div className="absolute -left-16 -top-20 h-40 w-40 rounded-full bg-emerald-300/20 blur-2xl" />
        <div className="absolute -bottom-24 -right-10 h-48 w-48 rounded-full bg-teal-300/20 blur-3xl" />
        <h1 className="relative text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
          لوحة التحكم - الطلبات
        </h1>
        <p className="relative mt-3 max-w-xl text-sm leading-6 text-emerald-50/80 sm:text-base">
          تابع حالة الطلبات والمبيعات من مكان واحد
        </p>
      </div>

      {loading && (
        <div className="w-full rounded-2xl border border-slate-200 bg-white/90 py-16 text-center shadow-xl shadow-slate-300/50">
          <p className="font-semibold text-slate-600">جاري تحميل الطلبات...</p>
        </div>
      )}

      {errorMsg && (
        <p className="w-full rounded-2xl border border-red-200 bg-red-50 p-4 text-center font-semibold text-red-700 shadow-sm">
          {errorMsg}
        </p>
      )}

      {!loading && !errorMsg && (
        <div className="w-full max-w-full overflow-hidden rounded-2xl border border-slate-300 bg-gradient-to-b from-white to-slate-50 shadow-2xl shadow-slate-300/60">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
            <div className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-100/80 p-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">جميع الطلبات</h2>
                <p className="mt-1 text-xs text-slate-500">آخر الطلبات مضافة أولاً</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {orders.length} طلب
              </span>
            </div>
          
          </div>
          <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-right text-xs lg:text-sm">
            <thead className="bg-slate-800 text-white">
              <tr>
                <th className="px-2 py-3 font-bold sm:px-3">الاسم الكامل</th>
                <th className="px-2 py-3 font-bold sm:px-3">رقم الهاتف</th>
                <th className="px-2 py-3 font-bold sm:px-3">الولاية / البلدية</th>
                <th className="px-2 py-3 font-bold sm:px-3">العنوان أو رابط الموقع</th>
                <th className="px-2 py-3 font-bold sm:px-3">طريقة التوصيل</th>
                <th className="px-2 py-3 font-bold sm:px-3">المنتوج</th>
                <th className="px-2 py-3 font-bold sm:px-3">المبلغ الإجمالي</th>
                <th className="px-2 py-3 text-center font-bold sm:px-3">تأكيد الطلبية</th>
                <th className="px-2 py-3 font-bold sm:px-3">أندرسون / رقم التتبع</th>
                <th className="px-2 py-3 text-center font-bold text-amber-300 sm:px-3">البيع</th>
                <th className="px-2 py-3 text-center font-bold text-red-300 sm:px-3">إلغاء البيع</th>
                <th className="px-2 py-3 text-center font-bold sm:px-3">حذف</th>
                <th className="px-2 py-3 font-bold sm:px-3">المعرّف</th>
              </tr>
            </thead>
            {/* ============================================ body  ============================= */}
            {/* ============================================ body  ============================= */}

            <tbody className="divide-y divide-slate-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="13" className="p-10 text-center text-slate-500">
                    لا توجد طلبات حتى الآن.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  // ==================== start rows ==========================
                  <tr key={order.id} className="border-b border-slate-200 transition-colors odd:bg-slate-50/70 last:border-0 hover:bg-emerald-50">
                      {/* first row */}
                    <td className="px-2 py-3 font-bold text-slate-800 sm:px-3">
                      {order.full_name}
                    </td>

                      {/* secand row */}
                    <td className="px-2 py-3 font-mono text-slate-500 sm:px-3" dir="ltr">
                      {order.phone}
                    </td>
                      {/* third row */}
                    <td className="px-2 py-3 text-slate-600 sm:px-3">
                      {order.wilaya} - {order.baladia}
                    </td>
                    <td className="max-w-40 break-words px-2 py-3 text-slate-600 sm:px-3">
                      {order.street_address || "—"}
                    </td>
                    <td className="px-2 py-3 text-slate-600 sm:px-3">
                      <div>
                        {order.delivery_type === "home"
                          ? "التوصيل إلى المنزل"
                          : order.delivery_type === "office"
                            ? "مكتب التوصيل"
                            : "غير محدد"}
                      </div>
                      {order.delivery_price != null && (
                        <div className="mt-1 text-xs text-slate-500">
                          {order.delivery_price} دج
                        </div>
                      )}
                    </td>
                      {/* fourth row */}
                    <td className="max-w-36 break-words px-2 py-3 font-semibold text-slate-700 sm:px-3">{order.product_name}</td>
                      {/* fifth row */}
                    <td className="whitespace-nowrap px-2 py-3 font-bold text-emerald-400 sm:px-3">
                      {order.total_price} دج
                    </td>


                      {/* sixth row */}
                    <td className="px-2 py-3 text-center sm:px-3">
                      <button
                        disabled={dispatchingOrderIds.includes(order.id) || Boolean(order.ecotrack_tracking) || order.cansel === true}
                        onClick={() => dispatchOrder(order.id)}
                        className={`inline-flex items-center whitespace-nowrap gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                          order.ecotrack_tracking || order.cansel
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                        }`}
                      >
                        {dispatchingOrderIds.includes(order.id) ? (
                          <><Loader2 size={14} className="animate-spin" /> جارٍ الإرسال...</>
                        ) : order.ecotrack_tracking ? (
                          <><CheckCircle size={14} /> تم الإرسال</>
                        ) : order.cansel ? (
                          "الطلب ملغي"
                        ) : (
                          "إرسال إلى أندرسون"
                        )}
                      </button>
                    </td>
                    <td className="px-2 py-3 text-slate-600 sm:px-3">
                      {order.ecotrack_tracking ? (
                        <span className="font-mono font-semibold text-emerald-700" dir="ltr">
                          {order.ecotrack_tracking}
                        </span>
                      ) : order.ecotrack_dispatch_status === "unknown" ? (
                        <span className="font-semibold text-red-600">
                          نتيجة غير مؤكدة؛ تحقق من أندرسون
                        </span>
                      ) : order.ecotrack_dispatch_status === "failed" ? (
                        <span className="font-semibold text-amber-700">تعذر الإرسال</span>
                      ) : order.ecotrack_dispatch_status === "processing" ? (
                        <span className="font-semibold text-blue-700">جارٍ الإرسال...</span>
                      ) : (
                        "لم يُرسل بعد"
                      )}
                    </td>
                    {/* seventh row */}
                     <td className="px-2 py-3 text-center sm:px-3">
                          <button
                          onClick={() => updateSoldStatus(order.id, !order.sold)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            order.sold
                              ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                              : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
                          }`}
                        >
                          
                        
                          {order.sold
                            ? (
                              <>
                              <CheckCircle size={14} /> 
                              تم البيع
                              </>
                            )
                            :(
                              <>
                              
                          لم يتم البيع بعد
                              </>
                          )
                            }
                        </button>
                      </td> 
                      {/* seventh++ row */}
                       <td className="px-2 py-3 text-center sm:px-3">
                          <button
                          onClick={() => updateCancelStatus(order.id, !order.cansel)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            order.cansel
                              ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                              : "border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100"
                          }`}
                        >
                          
                        
                          { order.cansel
                            ? (
                              <>
                              <CheckCircle size={14} /> 
                              تم الإلغاء
                              </>
                            )
                            :(
                              <>
                              
                           لم يتم الإلغاء بعد
                              </>
                          )
                            }
                        </button>
                      </td> 

                      
                          {/* eighth row  */}
                    <td className="px-2 py-3 text-center sm:px-3">
                      <button
                        onClick={() => openDeleteConfirm(order.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                        <Trash2 size={14} />
                        حذف
                      </button>
                    </td>
                    {/* ninth row */}
                     <td className="max-w-28 break-all px-2 py-3 text-center font-mono text-xs text-slate-500 sm:px-3" >
                    {order.id}
                   </td> 


                  </tr>
                  // --------------------------- end rows ---------------------------------------- 
                  
                ))
              )}   
            </tbody>
          </table>
          </div>
        </div>
      )}
      <div className="mt-8 flex w-full items-center justify-between rounded-2xl border border-emerald-200 bg-gradient-to-br from-white via-white to-emerald-50/70 p-4 shadow-xl shadow-slate-300/50 sm:p-6">
          <OrdersDonutChart/>
      </div>
      <div className="mt-8 w-full min-w-0">
        <Calculator/>

      </div>
      <div className="mt-8 w-full">
        <VisitorStats />
      </div>
    </div>
  );
}