import { OrderStatus } from "@/types/order";

/**
 * DB에 저장된 다양한 상태값을 표준 OrderStatus('pending' | 'paid' | 'cancelled' | 'failed')로 정규화
 */
export function normalizeOrderStatus(status?: string | null): OrderStatus {
  const s = (status || "").trim().toLowerCase();
  if (s === "pending" || s === "ready" || s === "waiting" || s === "created") {
    return "pending";
  }
  if (s === "paid" || s === "completed" || s === "done" || s === "success") {
    return "paid";
  }
  if (s === "cancelled" || s === "canceled" || s === "refunded") {
    return "cancelled";
  }
  if (s === "failed" || s === "fail" || s === "error" || s === "aborted") {
    return "failed";
  }
  return "pending";
}

export function getOrderStatusBadge(status?: string | null) {
  const normalized = normalizeOrderStatus(status);
  switch (normalized) {
    case "pending":
      return {
        label: "결제 대기",
        bg: "bg-amber-50",
        text: "text-amber-700",
        border: "border-amber-200",
        dot: "bg-amber-500",
      };
    case "paid":
      return {
        label: "결제 완료",
        bg: "bg-emerald-50",
        text: "text-emerald-700",
        border: "border-emerald-200",
        dot: "bg-emerald-500",
      };
    case "cancelled":
      return {
        label: "주문 취소",
        bg: "bg-zinc-100",
        text: "text-zinc-600",
        border: "border-zinc-200",
        dot: "bg-zinc-400",
      };
    case "failed":
      return {
        label: "결제 실패",
        bg: "bg-rose-50",
        text: "text-rose-700",
        border: "border-rose-200",
        dot: "bg-rose-500",
      };
  }
}

export function getPaymentMethodLabel(method?: string | null): string {
  if (!method) return "미지정 (결제 전)";
  const m = method.trim().toLowerCase();
  switch (m) {
    case "card":
      return "신용/체크카드";
    case "transfer":
    case "bank_transfer":
      return "계좌이체";
    case "virtual_account":
      return "가상계좌";
    case "easy_pay":
    case "kakaopay":
    case "tosspay":
    case "naverpay":
      return "간편결제";
    default:
      return method;
  }
}

export function getPaymentStatusLabel(
  paymentStatus?: string | null,
  orderStatus?: string | null
): string {
  if (!paymentStatus) {
    const normOrder = normalizeOrderStatus(orderStatus);
    if (normOrder === "paid") return "결제 완료";
    if (normOrder === "cancelled") return "결제 취소 (미결제)";
    if (normOrder === "failed") return "결제 실패";
    return "결제 대기";
  }
  const s = paymentStatus.trim().toLowerCase();
  if (s === "completed" || s === "paid" || s === "done") return "결제 완료";
  if (s === "ready" || s === "pending") return "결제 대기";
  if (s === "failed") return "결제 실패";
  if (s === "refunded" || s === "cancelled" || s === "canceled") return "결제 취소/환불";
  return paymentStatus;
}
