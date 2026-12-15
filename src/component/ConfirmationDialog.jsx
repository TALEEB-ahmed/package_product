import { AlertTriangle, HelpCircle } from "lucide-react";

export default function ConfirmationDialog({
  isOpen,
  title = "تأكيد",
  message,
  onConfirm,
  onCancel,
  confirmText = "تأكيد",
  cancelText = "إلغاء",
  isDangerous = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity p-4" dir="rtl">
      <div className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Dynamic Icon */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
              isDangerous
                ? "bg-red-100 text-red-600"
                : "bg-blue-100 text-blue-600"
            }`}
          >
            {isDangerous ? <AlertTriangle size={24} /> : <HelpCircle size={24} />}
          </div>

          <div className="flex-1 text-right">
            <h2 className="text-xl font-bold text-gray-900">
              {title}
            </h2>
            <p className="mt-1 text-sm text-gray-600 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200"
          >
            {cancelText}
          </button>
          
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-md transition focus:outline-none focus:ring-2 ${
              isDangerous
                ? "bg-red-600 hover:bg-red-700 focus:ring-red-400"
                : "bg-black hover:bg-gray-800 focus:ring-gray-400"
            }`}
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  );
}