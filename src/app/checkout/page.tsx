"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Course } from "@/types/course";
import { formatCurrencyKRW } from "@/utils/format";
import { ENROLLMENT_CONFIG } from "@/constants/enrollment";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import { getOrderStatusBadge, normalizeOrderStatus } from "@/utils/orderStatus";
import {
  CreditCard,
  User,
  Clock,
  ArrowLeft,
  ShoppingBag,
  ShieldAlert,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
} from "lucide-react";

interface OrderDetail {
  id: string;
  user_id: string;
  total_amount: number;
  status: "pending" | "paid" | "cancelled" | "failed";
  created_at: string;
  order_items: {
    id: string;
    course_id: number;
    course_name: string;
    credits: number;
    price: number;
  }[];
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { user, isLoading: isAuthLoading } = useAuth();
  const { showToast } = useCart();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
          cache: "no-store",
        });
        const data = await res.json();

        if (!res.ok || !data.success || !data.order) {
          setError(data.message || "주문 내역을 찾을 수 없습니다.");
        } else {
          setOrder(data.order as unknown as OrderDetail);
        }
      } catch (err: any) {
        setError(err.message || "주문 내역을 조회하는 중 오류가 발생했습니다.");
      } finally {
        setLoading(false);
      }
    }

    if (!isAuthLoading) {
      loadOrder();
    }
  }, [orderId, isAuthLoading]);

  if (isAuthLoading || loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          <p className="text-sm font-medium text-zinc-500">주문 결제 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 mb-4">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 mb-2">
          {error || "유효한 주문 정보가 없습니다"}
        </h2>
        <p className="text-xs text-zinc-500 max-w-sm mb-6 leading-relaxed">
          장바구니에서 과목을 선택한 후 &apos;선택 과목 수강신청&apos;을 통해 주문을 생성해 주세요.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-700 shadow-xs hover:bg-zinc-50 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>장바구니로 돌아가기</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-zinc-800 transition-colors"
          >
            <span>홈으로 이동</span>
          </Link>
        </div>
      </div>
    );
  }

  const totalCredits = (order.order_items || []).reduce(
    (acc, item) => acc + Number(item.credits || 0),
    0
  );

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "학생 사용자";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 상단 체크아웃 헤더 배너 */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 md:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-md">
              <CreditCard className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  결제 대기중 ({order.status})
                </span>
                <span className="text-xs font-mono text-zinc-400">
                  #{order.id.slice(0, 8)}
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black text-zinc-900 tracking-tight">
                수강신청 주문 확인 및 결제 (Checkout)
              </h1>
              <p className="text-xs text-zinc-500">
                주문이 데이터베이스에 정상 등록되었습니다. 내역을 확인해 주세요.
              </p>
            </div>
          </div>

          <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100">
            <span className="text-[11px] font-semibold text-zinc-400 block uppercase tracking-wider">
              주문 일시
            </span>
            <span className="text-xs font-medium text-zinc-700">
              {new Date(order.created_at).toLocaleString("ko-KR", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* 안내 고지 */}
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-900 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <p className="font-bold">모의 결제 시스템 안내</p>
          <p className="text-amber-800/90">
            {ENROLLMENT_CONFIG.DISCLAIMER_MESSAGE} 현재 결제 모듈 연동 전 단계이므로 실제 결제 승인은 이루어지지 않으며, 장바구니 품목은 결제 완료 시점까지 안전하게 보존됩니다.
          </p>
        </div>
      </div>

      {/* 2열 상세 정보 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 좌측: 주문 항목 명세 (2열) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-zinc-600" />
              <span>주문 교과목 항목 ({order.order_items?.length || 0}과목)</span>
            </h2>
            <span className="text-xs text-zinc-400 font-medium">
              총 {totalCredits}학점
            </span>
          </div>

          <div className="space-y-3">
            {order.order_items?.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs hover:border-zinc-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
                      ID: {item.course_id}
                    </span>
                    <h3 className="text-sm font-bold text-zinc-900">{item.course_name}</h3>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    신청 학점: {item.credits}학점
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-zinc-400 block font-normal">신청 당시 수강가격</span>
                  <span className="text-sm font-black text-emerald-600">
                    {formatCurrencyKRW(item.price)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 우측: 결제 정보 요약 (1열) */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              신청자 및 주문 정보
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">성명</span>
                <span className="font-semibold text-zinc-900">{userName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">계정 이메일</span>
                <span className="font-semibold text-zinc-900 truncate max-w-[170px]" title={user?.email}>
                  {user?.email || "로그인 계정"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">주문 상태</span>
                <span className="font-bold text-amber-600 uppercase text-[11px]">
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500">주문 번호</span>
                <span className="font-mono text-[11px] text-zinc-600 truncate max-w-[150px]">
                  {order.id}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              최종 결제 금액
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>신청 교과목 수</span>
                <span className="font-bold text-zinc-900">{order.order_items?.length || 0}개</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>총 신청 학점</span>
                <span className="font-bold text-zinc-900">
                  {totalCredits}학점{" "}
                  <span className="text-zinc-400 font-normal">/ {ENROLLMENT_CONFIG.MAX_CREDITS}학점</span>
                </span>
              </div>
              <div className="pt-3 border-t border-zinc-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-zinc-900">총 결제예정금액</span>
                <span className="text-xl font-black text-emerald-600">
                  {formatCurrencyKRW(order.total_amount)}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <div className="rounded-xl bg-zinc-50 border border-zinc-200/80 p-3 text-[11px] text-zinc-500 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>장바구니 품목은 결제 완료 전까지 안전하게 보존됩니다.</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              {normalizeOrderStatus(order.status) === "pending" ? (
                <button
                  type="button"
                  onClick={() => {
                    showToast("수강신청 결제 기능은 추후 연동될 예정입니다. 주문이 안전하게 저장되었습니다.");
                  }}
                  className="w-full py-3 text-center rounded-xl bg-zinc-900 text-xs font-bold text-white hover:bg-black transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>모의 결제 진행하기</span>
                </button>
              ) : (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center text-xs font-semibold text-zinc-600">
                  {getOrderStatusBadge(order.status).label} 상태의 주문은 다시 결제할 수 없습니다.
                </div>
              )}

              <Link
                href={`/my/orders/${order.id}`}
                className="w-full py-2.5 text-center rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                주문 상세내역 보기
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      <SidebarMenu />

      <div className="flex flex-1 flex-col overflow-hidden">
        <TopNavBar />

        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8">
          <Suspense
            fallback={
              <div className="flex h-96 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
              </div>
            }
          >
            <CheckoutContent />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
