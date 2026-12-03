"use client";

import { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Order } from "@/types/order";
import { formatCurrencyKRW, parseSafeNumber } from "@/utils/format";
import { getOrderStatusBadge, normalizeOrderStatus } from "@/utils/orderStatus";
import {
  Package,
  ArrowLeft,
  Lock,
  Compass,
  Clock,
  CheckCircle2,
  ListOrdered,
  AlertTriangle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  XCircle,
  Eye,
  X,
  Loader2,
} from "lucide-react";

type FilterTab = "all" | "pending" | "paid" | "cancelled_failed";

const ITEMS_PER_PAGE = 10;

export default function MyOrdersPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { openLoginModal, showToast } = useCart();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [currentPage, setCurrentPage] = useState(1);

  // 주문 취소 확인 모달 상태
  const [cancelTargetOrder, setCancelTargetOrder] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "주문내역을 불러오지 못했습니다.");
      }

      setOrders((data.orders || []) as Order[]);
    } catch (err: any) {
      setError(err.message || "주문내역 조회 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthLoading) {
      fetchOrders();
    }
  }, [isAuthLoading, fetchOrders]);

  // 로그아웃 시 주문 데이터 초기화
  useEffect(() => {
    if (!isAuthLoading && !user) {
      setOrders([]);
      setActiveFilter("all");
      setCurrentPage(1);
    }
  }, [user, isAuthLoading]);

  // 전체 주문 기준 통계 계산
  const stats = useMemo(() => {
    let paidCount = 0;
    let pendingCount = 0;
    let cancelledFailedCount = 0;

    for (const order of orders) {
      const norm = normalizeOrderStatus(order.status);
      if (norm === "paid") paidCount++;
      else if (norm === "pending") pendingCount++;
      else cancelledFailedCount++;
    }

    return {
      total: orders.length,
      paid: paidCount,
      pending: pendingCount,
      cancelledFailed: cancelledFailedCount,
    };
  }, [orders]);

  // 상태 필터링
  const filteredOrders = useMemo(() => {
    if (activeFilter === "all") return orders;
    return orders.filter((order) => {
      const norm = normalizeOrderStatus(order.status);
      if (activeFilter === "pending") return norm === "pending";
      if (activeFilter === "paid") return norm === "paid";
      return norm === "cancelled" || norm === "failed";
    });
  }, [orders, activeFilter]);

  // 페이지네이션 (10건씩)
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrders.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOrders, currentPage]);

  const handleFilterChange = (tab: FilterTab) => {
    setActiveFilter(tab);
    setCurrentPage(1);
  };

  // 주문 취소 실행
  const handleConfirmCancel = async () => {
    if (!cancelTargetOrder) return;
    setIsCancelling(true);
    try {
      const res = await fetch("/api/orders/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: cancelTargetOrder.id }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        showToast(data.message || "주문 취소에 실패했습니다.");
        return;
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === cancelTargetOrder.id ? { ...o, status: "cancelled" } : o
        )
      );
      showToast("주문이 정상적으로 취소되었습니다.");
      setCancelTargetOrder(null);
    } catch {
      showToast("네트워크 오류로 주문 취소에 실패했습니다.");
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans">
      <Suspense fallback={<div className="w-64 min-h-screen bg-[#141416]" />}>
        <SidebarMenu />
      </Suspense>

      <main className="flex-1 px-4 sm:px-8 py-7 overflow-y-auto max-w-[1600px]">
        <TopNavBar />

        {/* 페이지 상단 헤더 */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
              <Link
                href="/"
                className="hover:text-zinc-900 transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                홈으로 돌아가기
              </Link>
              <span>/</span>
              <span className="text-zinc-800 font-medium">내 주문내역</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-xs">
                <Package className="h-4.5 w-4.5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                  내 주문내역
                </h1>
                <p className="text-xs text-zinc-500 mt-0.5">
                  교과목 주문 및 결제 현황을 확인할 수 있습니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 1. 인증 로딩 중 스켈레톤 */}
        {isAuthLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-2xl bg-zinc-200/60 animate-pulse"
                />
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-36 rounded-2xl bg-zinc-200/60 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : !user ? (
          /* 2. 비로그인 안내 화면 */
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-12 sm:p-16 text-center text-zinc-500 max-w-md mx-auto my-12 shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-900 mb-4 shadow-2xs">
              <Lock className="h-6 w-6" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 border border-amber-200 mb-3">
              <span>로그인 필요</span>
            </div>
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
              로그인이 필요한 서비스입니다
            </h2>
            <p className="text-xs text-zinc-500 mt-2 mb-7 leading-relaxed">
              내 주문내역 및 결제 현황을 조회하시려면 Google 계정으로 로그인해 주세요.
            </p>
            <button
              type="button"
              onClick={openLoginModal}
              className="w-full flex items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white py-3 px-4 text-xs font-semibold text-zinc-700 shadow-2xs hover:bg-zinc-50 hover:border-zinc-300 active:scale-[0.99] transition-all cursor-pointer"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span>Google 계정으로 로그인</span>
            </button>
          </div>
        ) : isLoading ? (
          /* 3. 데이터 로딩 스켈레톤 UI */
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-2xl border border-zinc-200/80 bg-white p-5 animate-pulse flex flex-col justify-between"
                >
                  <div className="h-3 w-20 rounded bg-zinc-200" />
                  <div className="h-7 w-16 rounded bg-zinc-200" />
                </div>
              ))}
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-40 rounded-2xl border border-zinc-200/80 bg-white p-6 animate-pulse flex flex-col justify-between"
                >
                  <div className="flex justify-between">
                    <div className="h-4 w-36 rounded bg-zinc-200" />
                    <div className="h-5 w-20 rounded-full bg-zinc-200" />
                  </div>
                  <div className="h-5 w-64 rounded bg-zinc-100" />
                  <div className="h-9 w-full rounded-xl bg-zinc-100" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          /* 4. 조회 실패 오류 상태 */
          <div className="rounded-3xl border border-rose-200 bg-white p-10 text-center max-w-md mx-auto my-12 shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="text-base font-bold text-zinc-900">
              주문내역을 불러오지 못했습니다
            </h2>
            <p className="text-xs text-zinc-500 mt-1.5 mb-6">{error}</p>
            <button
              type="button"
              onClick={fetchOrders}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-black transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>다시 시도</span>
            </button>
          </div>
        ) : orders.length === 0 ? (
          /* 5. 빈 주문내역 */
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-12 sm:p-16 text-center text-zinc-400 max-w-md mx-auto my-12 shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-50 border border-zinc-100 text-zinc-400 mb-4 shadow-2xs">
              <Package className="h-7 w-7 text-zinc-400" />
            </div>
            <h2 className="text-xl font-bold text-zinc-800 tracking-tight">
              아직 주문한 교과목이 없습니다.
            </h2>
            <p className="text-xs text-zinc-400 mt-2 mb-7 leading-relaxed">
              원하는 교양과목을 장바구니에 담고 수강신청 주문을 생성해 보세요.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-7 py-3.5 text-xs font-bold text-white shadow-xs hover:bg-black active:scale-[0.99] transition-all"
            >
              <Compass className="h-4 w-4" />
              <span>교과목 둘러보기</span>
            </Link>
          </div>
        ) : (
          /* 6. 주문내역 본문 (요약 통계 + 필터 + 주문 리스트 + 페이지네이션) */
          <div className="space-y-6 pb-16">
            {/* 상단 통계 카드 3개 (전체 주문 기준) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-zinc-500">
                    전체 주문 수
                  </span>
                  <p className="text-2xl font-black text-zinc-900 mt-1">
                    {stats.total}건
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700">
                  <ListOrdered className="h-5 w-5" />
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-zinc-500">
                    결제 완료 주문 수
                  </span>
                  <p className="text-2xl font-black text-emerald-600 mt-1">
                    {stats.paid}건
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-zinc-500">
                    결제 대기 주문 수
                  </span>
                  <p className="text-2xl font-black text-amber-600 mt-1">
                    {stats.pending}건
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* 상태 필터 탭 */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: "전체", count: stats.total },
                  { id: "pending", label: "결제 대기", count: stats.pending },
                  { id: "paid", label: "결제 완료", count: stats.paid },
                  {
                    id: "cancelled_failed",
                    label: "취소/실패",
                    count: stats.cancelledFailed,
                  },
                ] as { id: FilterTab; label: string; count: number }[]
              ).map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleFilterChange(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-zinc-900 text-white shadow-xs"
                        : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 필터 결과가 비어있을 때 */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-zinc-200 bg-white p-12 text-center">
                <p className="text-sm font-semibold text-zinc-700">
                  선택한 상태에 해당하는 주문내역이 없습니다.
                </p>
                <button
                  type="button"
                  onClick={() => handleFilterChange("all")}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  전체 주문 보기
                </button>
              </div>
            ) : (
              /* 주문 카드 목록 */
              <div className="space-y-4">
                {paginatedOrders.map((order) => {
                  const badge = getOrderStatusBadge(order.status);
                  const normStatus = normalizeOrderStatus(order.status);
                  const items = order.order_items || [];
                  const courseCount = items.length;
                  const totalCredits = items.reduce(
                    (acc, item) => acc + parseSafeNumber(item.credits),
                    0
                  );
                  const firstCourseName =
                    items[0]?.course_name || "교과목 정보 없음";
                  const courseTitleSummary =
                    courseCount > 1
                      ? `${firstCourseName} 외 ${courseCount - 1}과목`
                      : firstCourseName;

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-zinc-200/90 bg-white p-5 sm:p-6 shadow-2xs hover:border-zinc-300 transition-all"
                    >
                      {/* 카드 상단: 주문번호, 일시, 상태 배지 */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-100">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="text-xs font-mono font-bold text-zinc-800 bg-zinc-100 px-2.5 py-1 rounded-lg">
                            주문번호 #{order.id.slice(0, 8)}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {new Date(order.created_at).toLocaleString("ko-KR", {
                              year: "numeric",
                              month: "2-digit",
                              day: "2-digit",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border px-3 py-1 text-xs font-bold ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                          {badge.label}
                        </span>
                      </div>

                      {/* 카드 본문: 교과목명, 수량/학점, 금액 */}
                      <div className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          <h3 className="text-base font-bold text-zinc-900">
                            {courseTitleSummary}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-zinc-500">
                            <span>
                              총 교과목 수:{" "}
                              <strong className="text-zinc-800">
                                {courseCount}과목
                              </strong>
                            </span>
                            <span>·</span>
                            <span>
                              총 신청 학점:{" "}
                              <strong className="text-zinc-800">
                                {totalCredits}학점
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="text-left md:text-right">
                          <span className="text-[11px] font-medium text-zinc-400 block">
                            총 주문금액
                          </span>
                          <span className="text-xl font-black text-emerald-600">
                            {formatCurrencyKRW(order.total_amount)}
                          </span>
                        </div>
                      </div>

                      {/* 카드 하단 액션 버튼 */}
                      <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-end gap-2.5">
                        <Link
                          href={`/my/orders/${order.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>주문 상세보기</span>
                        </Link>

                        {normStatus === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => setCancelTargetOrder(order)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>주문 취소</span>
                            </button>

                            <Link
                              href={`/checkout?orderId=${order.id}`}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2 text-xs font-bold text-white hover:bg-black shadow-xs transition-colors"
                            >
                              <CreditCard className="h-3.5 w-3.5" />
                              <span>결제하기</span>
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 페이지네이션 (한 페이지 10건) */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-1.5 pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  title="이전 페이지"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (pageNum) => {
                    const isActive = pageNum === currentPage;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`flex h-9 min-w-9 px-3 items-center justify-center rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          isActive
                            ? "bg-zinc-900 text-white shadow-xs"
                            : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  title="다음 페이지"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 주문 취소 확인 팝업 모달 */}
      {cancelTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="fixed inset-0"
            onClick={isCancelling ? undefined : () => setCancelTargetOrder(null)}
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
                    주문번호 #{cancelTargetOrder.id.slice(0, 8)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setCancelTargetOrder(null)}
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
                onClick={() => setCancelTargetOrder(null)}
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
