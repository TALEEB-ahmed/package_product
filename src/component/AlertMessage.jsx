export default function AlertMessage({ message, type = "error", onClose }) {
  return (
    <div className="fixed top-5 right-5 z-50">
      <div
        className={`flex max-w-[min(90vw,48rem)] items-start gap-3 rounded-lg px-5 py-4 shadow-lg ${
          type === "error"
            ? "bg-red-100 text-red-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        <span className="whitespace-pre-wrap break-words">{message}</span>

        <button
          type="button"
          onClick={onClose}
          className="shrink-0 font-bold"
        >
          ×
        </button>
      </div>
    </div>
  );
}






