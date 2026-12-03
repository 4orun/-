"use client";

import { useCart } from "@/context/CartContext";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function GlobalToast() {
  const { toastMessage } = useCart();

  if (!toastMessage) return null;

  const isWarning = toastMessage.includes("이미") || toastMessage.includes("실패") || toastMessage.includes("오류");

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200 pointer-events-none">
      <div
        className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 shadow-xl text-xs font-semibold border ${
          isWarning
            ? "bg-amber-50 text-amber-900 border-amber-200"
            : "bg-zinc-900 text-white border-zinc-800"
        }`}
      >
        {isWarning ? (
          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
        ) : (
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
        )}
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
