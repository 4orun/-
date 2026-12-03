"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Course } from "@/types/course";
import { formatCurrencyKRW } from "@/utils/format";
import { ENROLLMENT_CONFIG } from "@/constants/enrollment";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import {
  CheckCircle2,
  User,
  Clock,
  ArrowLeft,
  ShoppingBag,
  ShieldAlert,
  GraduationCap,
  Sparkles,
} from "lucide-react";

interface OrderSessionData {
  orderId: string;
  courses: Course[];
  totalCredits: number;
  totalPrice: number;
  createdAt: string;
}

function OrderContent() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("orderId");
  const { user, isLoading: isAuthLoading } = useAuth();

  const [orderData, setOrderData] = useState<OrderSessionData | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const raw = sessionStorage.getItem("current_order_session");
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as OrderSessionData;
          if (parsed && (!orderIdParam || parsed.orderId === orderIdParam)) {
            setOrderData(parsed);
            return;
          }
        } catch (e) {
          console.error("주문 세션 복원 오류:", e);
        }
      }
    }
  }, [orderIdParam]);

  if (!mounted || isAuthLoading) {
    return (
      <div className="flex h-full min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
          <p className="text-sm font-medium text-zinc-500">주문 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // 주문 세션 정보가 없거나 직접 접근한 경우
  if (!orderData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 mb-4">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 mb-2">유효한 주문 정보가 없습니다</h2>
        <p className="text-xs text-zinc-500 max-w-sm mb-6 leading-relaxed">
          장바구니에서 과목을 선택한 후 &apos;선택 과목 수강신청&apos;을 통해 주문 생성 단계로 진입해 주세요.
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

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "학생 사용자";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 상단 알림 배너: 주문 접수 완료 */}
      <div className="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/40 p-6 md:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  주문 접수 완료
                </span>
                <span className="text-xs font-mono text-zinc-400">
                  #{orderData.orderId.slice(0, 8)}
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-black text-zinc-900 tracking-tight">
                수강신청 주문서가 성공적으로 생성되었습니다
              </h1>
              <p className="text-xs text-zinc-500">
                신청 교과목의 유효성(중복·시간표·학점 한도) 검증이 정상 통과되었습니다.
              </p>
            </div>
          </div>

          <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-zinc-100">
            <span className="text-[11px] font-semibold text-zinc-400 block uppercase tracking-wider">
              신청 일시
            </span>
            <span className="text-xs font-medium text-zinc-700">
              {new Date(orderData.createdAt).toLocaleString("ko-KR", {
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

      {/* 비공식 모의 시스템 고지 배너 */}
      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-900 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1 leading-relaxed">
          <p className="font-bold">시스템 안내 사항</p>
          <p className="text-amber-800/90">
            {ENROLLMENT_CONFIG.DISCLAIMER_MESSAGE} (현재 단계는 결제 전 주문 생성 단계이며, 실제 수강신청 결제 기능은 후속 단계에서 연동될 예정입니다.)
          </p>
        </div>
      </div>

      {/* 주문 상세 2열 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 좌측: 신청 교과목 목록 (2열) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-900 flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-zinc-600" />
              <span>신청 교과목 명세서 ({orderData.courses.length}과목)</span>
            </h2>
            <span className="text-xs text-zinc-400 font-medium">
              총 {orderData.totalCredits}학점
            </span>
          </div>

          <div className="space-y-3">
            {orderData.courses.map((course, idx) => (
              <div
                key={course.순번 || course.id || idx}
                className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs hover:border-zinc-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-600">
                      {course.이수구분 || "교양"}
                    </span>
                    {course.이수영역 && (
                      <span className="rounded-md bg-zinc-50 border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-500">
                        {course.이수영역}
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-zinc-400">
                      [{course.학수번호 || "미부여"}]
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-zinc-900">{course.교과목명}</h3>
                  <div className="flex items-center gap-3 text-[11px] text-zinc-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3 text-zinc-400" />
                      {course.담당교수 || "담당교수 미정"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-zinc-400" />
                      {course["시간표(교시)"] || "시간 미정"}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-100 shrink-0">
                  <span className="text-xs font-semibold text-zinc-700">
                    {course.학점}학점
                  </span>
                  <span className="text-sm font-black text-emerald-600">
                    {formatCurrencyKRW(course.수강가격 || 0)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 우측: 신청자 정보 및 최종 수강료 요약 (1열) */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              신청자 정보
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">성명</span>
                <span className="font-semibold text-zinc-900">{userName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-100">
                <span className="text-zinc-500">계정(이메일)</span>
                <span className="font-semibold text-zinc-900 truncate max-w-[170px]" title={user?.email}>
                  {user?.email || "로그인 계정"}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500">주문 식별 번호</span>
                <span className="font-mono text-[11px] text-zinc-600 truncate max-w-[150px]">
                  {orderData.orderId}
                </span>
              </div>
            </div>
          </div>

          {/* 최종 금액 요약 카드 */}
          <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              수강신청 요약
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>신청 교과목 수</span>
                <span className="font-bold text-zinc-900">{orderData.courses.length}개</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>총 신청 학점</span>
                <span className="font-bold text-zinc-900">
                  {orderData.totalCredits}학점{" "}
                  <span className="text-zinc-400 font-normal">/ {ENROLLMENT_CONFIG.MAX_CREDITS}학점</span>
                </span>
              </div>
              <div className="pt-3 border-t border-zinc-100 flex justify-between items-baseline">
                <span className="text-sm font-bold text-zinc-900">총 수강가격</span>
                <span className="text-xl font-black text-emerald-600">
                  {formatCurrencyKRW(orderData.totalPrice)}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <div className="rounded-xl bg-zinc-50 border border-zinc-200/80 p-3 text-[11px] text-zinc-500 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                <span>주문이 정상 등록되었으며 장바구니에서 유지됩니다.</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/cart"
                className="w-full py-2.5 text-center rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                장바구니로 돌아가기
              </Link>
              <Link
                href="/"
                className="w-full py-2.5 text-center rounded-xl bg-zinc-900 text-xs font-bold text-white hover:bg-black transition-colors"
              >
                홈 (강의 목록)으로
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <div className="flex min-h-screen bg-[#F8F9FA]">
      {/* 데스크톱 왼쪽 사이드바 */}
      <SidebarMenu />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* 상단 네비게이션 헤더 */}
        <TopNavBar />

        {/* 본문 콘텐츠 */}
        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8">
          <Suspense
            fallback={
              <div className="flex h-96 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-900 border-t-transparent" />
              </div>
            }
          >
            <OrderContent />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
