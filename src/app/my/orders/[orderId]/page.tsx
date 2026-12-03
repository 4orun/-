"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types/order";
import { formatCurrencyKRW, parseSafeNumber } from "@/utils/format";
import {
  getOrderStatusBadge,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  normalizeOrderStatus,
} from "@/utils/orderStatus";
import {
  ArrowLeft,
  Package,
  Lock,
  AlertTriangle,
  RefreshCw,
  GraduationCap,
  CreditCard,
  XCircle,
  Calendar,
  Receipt,
  ShieldAlert,
  X,
  Loader2,
} from "lucide-react";

function OrderDetailContent() {
  const params = useParams();
  const orderId = typeof params?.orderId === "string" ? params.orderId : "";
  const { user, isLoading: isAuthLoading } = useAuth();
  const { openLoginModal, showToast } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 주문 취소 모달
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrderDetail = useCallback(async () => {
    if (!user || !orderId) {
      setOrder(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
        cache: "no-store",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(
          data.message || "주문을 찾을 수 없거나 조회 권한이 없습니다."
        );
      }

      setOrder(data.order as Order);
    } catch (err: any) {
      setError(err.message || "주문 상세 정보를 불러오지 못했습니다.");
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  }, [user, orderId]);

  useEffect(() => {
    if (!isAuthLoading) {
      fetchOrderDetail();
    }
  }, [isAuthLoading, fetchOrderDetail]);

  // 로그아웃 시 데이터 초기화
  useEffect(() => {
    if (!isAuthLoading && !user) {
      setOrder(null);
    }
  }, [user, isAuthLoading]);

  const handleConfirmCancel = async () => {
    if (!order) return;
    setIsCancelling(true);
    try {
      const res = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.message || "주문 취소에 실패했습니다.");
        return;
      }

      setOrder((prev) => (prev ? { ...prev, status: "cancelled" } : prev));
      showToast("주문이 정상적으로 취소되었습니다.");
      setIsCancelModalOpen(false);
    } catch {
      showToast("네트워크 오류로 주문 취소에 실패했습니다.");
    } finally {
      setIsCancelling(false);
    }
  };

  const items = order?.order_items || [];
  const totalCredits = items.reduce(
    (acc, item) => acc + parseSafeNumber(item.credits),
    0
  );
  const latestPayment =
    order?.payments && order.payments.length > 0 ? order.payments[0] : null;
  const badge = order ? getOrderStatusBadge(order.status) : null;
  const normStatus = order ? normalizeOrderStatus(order.status) : null;

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans">
      <Suspense fallback={<div className="w-64 min-h-screen bg-[#141416]" />}>
        <SidebarMenu />
      </Suspense>

      <main className="flex-1 px-4 sm:px-8 py-7 overflow-y-auto max-w-[1600px]">
        <TopNavBar />

        {/* 상단 브레드크럼 */}
        <div className="mb-6 flex items-center gap-2 text-xs text-zinc-500 border-b border-zinc-200/80 pb-4">
          <Link
            href="/my/orders"
            className="hover:text-zinc-900 transition-colors flex items-center gap-1 font-medium"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            내 주문내역으로 돌아가기
          </Link>
          <span>/</span>
          <span className="text-zinc-800 font-semibold">주문 상세보기</span>
        </div>

        {isAuthLoading || isLoading ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="h-32 rounded-3xl bg-zinc-200/60 animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 h-64 rounded-3xl bg-zinc-200/60 animate-pulse" />
              <div className="h-64 rounded-3xl bg-zinc-200/60 animate-pulse" />
            </div>
          </div>
        ) : !user ? (
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-12 text-center text-zinc-500 max-w-md mx-auto my-12 shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-900 mb-4">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-zinc-900">
              로그인이 필요한 서비스입니다
            </h2>
            <p className="text-xs text-zinc-500 mt-2 mb-6 leading-relaxed">
              주문 상세 정보를 확인하려면 Google 계정으로 로그인해 주세요.
            </p>
            <button
              type="button"
              onClick={openLoginModal}
              className="w-full rounded-2xl bg-zinc-900 py-3 px-4 text-xs font-bold text-white hover:bg-black transition-all cursor-pointer"
            >
              Google 계정으로 로그인
            </button>
          </div>
        ) : error || !order ? (
          <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center max-w-md mx-auto my-12 shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-base font-bold text-zinc-900">
              주문을 조회할 수 없습니다
            </h2>
            <p className="text-xs text-zinc-500 mt-1.5 mb-6">
              {error || "요청하신 주문 정보를 찾을 수 없습니다."}
            </p>
            <div className="flex items-center justify-center gap-2">
              <Link
                href="/my/orders"
                className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                목록으로
              </Link>
              <button
                type="button"
                onClick={fetchOrderDetail}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-black cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>다시 시도</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6 pb-16">
            {/* 1. 주문번호, 일시, 상태 헤더 카드 */}
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 md:p-8 shadow-2xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-sm">
                    <Package className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {badge && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
                          />
                          {badge.label}
                        </span>
                      )}
                      <span className="text-xs font-mono text-zinc-500">
                        주문번호 #{order.id}
                      </span>
                    </div>
                    <h1 className="text-xl md:text-2xl font-black text-zinc-900 tracking-tight">
                      주문 상세 명세서
                    </h1>
                    <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                      <span>
                        주문일시:{" "}
                        {new Date(order.created_at).toLocaleString("ko-KR", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                  </div>
                </div>

                {/* 상태별 액션 버튼 */}
                <div className="flex flex-wrap items-center gap-2">
                  {normStatus === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setIsCancelModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>주문 취소</span>
                      </button>
                      <Link
                        href={`/checkout?orderId=${order.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-black shadow-xs transition-colors"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        <span>결제하기</span>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 이미 결제된 주문 안내 (환불 절차 안내) */}
            {normStatus === "paid" && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 flex items-start gap-3">
                <ShieldAlert className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>결제 완료 안내:</strong> 이미 결제가 완료된 주문은
                  단순 주문 취소가 불가하며, 별도의 환불 절차를 통해 처리됩니다.
                </p>
              </div>
            )}

            {/* 2열 그리드: 좌측 교과목 목록 / 우측 결제 및 금액 요약 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 좌측: 주문 당시 order_items 목록 */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-zinc-600" />
                    <span>주문 교과목 목록 ({items.length}과목)</span>
                  </h2>
                  <span className="text-xs text-zinc-500 font-medium">
                    총 {totalCredits}학점
                  </span>
                </div>

                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
                            과목코드 {item.course_id}
                          </span>
                          <h3 className="text-sm font-bold text-zinc-900">
                            {item.course_name}
                          </h3>
                        </div>
                        <p className="text-xs text-zinc-500">
                          신청 학점: <strong className="text-zinc-800">{item.credits}학점</strong>
                        </p>
                      </div>

                      <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-100">
                        <span className="text-[11px] text-zinc-400 block">
                          주문 당시 수강가격
                        </span>
                        <span className="text-sm font-black text-emerald-600">
                          {formatCurrencyKRW(item.price)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 우측: 결제 정보 및 총액 요약 */}
              <div className="space-y-4">
                <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                    <Receipt className="h-3.5 w-3.5" />
                    <span>결제 정보</span>
                  </h3>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-zinc-100">
                      <span className="text-zinc-500">결제 방법</span>
                      <span className="font-semibold text-zinc-900">
                        {getPaymentMethodLabel(latestPayment?.payment_method)}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-zinc-100">
                      <span className="text-zinc-500">결제 일시</span>
                      <span className="font-semibold text-zinc-900">
                        {latestPayment?.paid_at
                          ? new Date(latestPayment.paid_at).toLocaleString(
                              "ko-KR",
                              {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )
                          : "-"}
                      </span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-zinc-500">결제 상태</span>
                      <span className="font-bold text-zinc-900">
                        {getPaymentStatusLabel(
                          latestPayment?.status,
                          order.status
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    주문 금액 요약
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-zinc-600">
                      <span>총 교과목 수</span>
                      <span className="font-bold text-zinc-900">
                        {items.length}개
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>총 신청 학점</span>
                      <span className="font-bold text-zinc-900">
                        {totalCredits}학점
                      </span>
                    </div>
                    <div className="pt-3 border-t border-zinc-100 flex justify-between items-baseline">
                      <span className="text-sm font-bold text-zinc-900">
                        총 주문금액
                      </span>
                      <span className="text-xl font-black text-emerald-600">
                        {formatCurrencyKRW(order.total_amount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 주문 취소 확인 모달 */}
      {isCancelModalOpen && order && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={isCancelling ? undefined : () => setIsCancelModalOpen(false)}
          />
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-zinc-200 z-10 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">
                    주문을 취소하시겠습니까?
                  </h3>
                  <p className="text-xs text-zinc-500">
                    주문번호 #{order.id.slice(0, 8)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setIsCancelModalOpen(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-zinc-50 border border-zinc-200/80 p-3.5 text-xs text-zinc-600 leading-relaxed">
              취소된 주문은 삭제되지 않고{" "}
              <strong className="text-zinc-900">주문 취소</strong> 상태로 기록이
              보존됩니다. 취소 후에는 다시 결제할 수 없습니다.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setIsCancelModalOpen(false)}
                className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
              >
                닫기
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {isCancelling ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>취소 처리 중...</span>
                  </>
                ) : (
                  <span>주문 취소 확정</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen bg-[#F8F9FA]">
          <div className="w-64 min-h-screen bg-[#141416] hidden md:block" />
          <div className="flex-1 p-8 flex items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          </div>
        </div>
      }
    >
      <OrderDetailContent />
    </Suspense>
  );
}
