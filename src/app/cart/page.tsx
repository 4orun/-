"use client";

import { Suspense, useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import CartCourseCard from "@/components/CartCourseCard";
import CartSummary from "@/components/CartSummary";
import CourseDetailModal from "@/components/CourseDetailModal";
import EnrollmentConfirmModal from "@/components/EnrollmentConfirmModal";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Course } from "@/types/course";
import { parseSafeNumber } from "@/utils/format";
import { validateEnrollment } from "@/utils/schedule";
import { ENROLLMENT_CONFIG } from "@/constants/enrollment";
import {
  ShoppingCart,
  ArrowLeft,
  Lock,
  Compass,
  CheckSquare,
  Square,
  Sparkles,
  Trash2,
  AlertCircle,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { cartItems, cartCount, clearCart, removeSelectedFromCart, openLoginModal, showToast } = useCart();
  const [isClearing, setIsClearing] = useState(false);
  const [isDeletingSelected, setIsDeletingSelected] = useState(false);

  // 1. 선택된 교과목 ID Set (기본값: 전체 선택)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => {
    return new Set(cartItems.map((item) => Number(item.course_id)));
  });

  // 상세 모달 상태
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // 수강신청 확인 모달 상태
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // 카트 아이템이 로드되었을 때 기본적으로 신규 아이템도 선택 상태에 포함
  const validCourses = useMemo(() => {
    return cartItems
      .map((item) => item.course)
      .filter((c): c is Course => !!c && !!(c.순번 || c.id));
  }, [cartItems]);

  // 선택된 교과목 목록
  const selectedCourses = useMemo(() => {
    return validCourses.filter((c) => selectedIds.has(Number(c.순번 || c.id)));
  }, [validCourses, selectedIds]);

  // 2. 전체 선택 여부 판단
  const isAllSelected = validCourses.length > 0 && selectedCourses.length === validCourses.length;

  // 3. 전체 선택 및 선택 해제 토글
  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(validCourses.map((c) => Number(c.순번 || c.id))));
    }
  };

  // 4. 개별 선택 토글
  const handleToggleSelectCourse = (courseId: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(courseId)) {
        next.delete(courseId);
      } else {
        next.add(courseId);
      }
      return next;
    });
  };

  // 5. 선택한 교과목의 총 학점 및 총 수강가격 실시간 계산
  const { selectedCredits, selectedPrice } = useMemo(() => {
    return selectedCourses.reduce(
      (acc, c) => {
        const credit = parseSafeNumber(c.학점);
        const price = parseSafeNumber(c.수강가격);
        return {
          selectedCredits: acc.selectedCredits + credit,
          selectedPrice: acc.selectedPrice + price,
        };
      },
      { selectedCredits: 0, selectedPrice: 0 }
    );
  }, [selectedCourses]);

  // 6. 클라이언트 측 유효성 검증 (시간표 중복, 학점 초과 등)
  const validationResult = useMemo(() => {
    if (selectedCourses.length === 0) return null;
    return validateEnrollment(selectedCourses);
  }, [selectedCourses]);

  // 선택 항목 삭제 확인 및 실행
  const handleDeleteSelected = async () => {
    if (selectedCourses.length === 0) {
      showToast("삭제할 교과목을 1개 이상 선택해 주세요.");
      return;
    }

    const confirmed = window.confirm(`선택한 ${selectedCourses.length}개 교과목을 장바구니에서 삭제하시겠습니까?`);
    if (!confirmed) return;

    setIsDeletingSelected(true);
    try {
      const selectedIdList = Array.from(selectedIds);
      const ok = await removeSelectedFromCart(selectedIdList);
      if (ok) {
        setSelectedIds(new Set());
      }
    } finally {
      setIsDeletingSelected(false);
    }
  };

  // 전체 삭제 확인 및 실행
  const handleClearAll = async () => {
    if (cartItems.length === 0) return;
    const confirmed = window.confirm("장바구니에 담긴 모든 교과목을 삭제하시겠습니까?");
    if (!confirmed) return;

    setIsClearing(true);
    try {
      const ok = await clearCart();
      if (ok) {
        setSelectedIds(new Set());
      }
    } finally {
      setIsClearing(false);
    }
  };

  // 7. '선택 과목 수강신청' 버튼 클릭 핸들러
  const handleOpenEnrollModal = () => {
    if (selectedCourses.length === 0) {
      showToast("수강신청할 교과목을 1개 이상 선택해 주세요.");
      return;
    }

    // 클라이언트 즉시 검증
    if (validationResult && !validationResult.isValid) {
      setValidationError(validationResult.errorMessage || "수강신청 조건을 만족하지 않습니다.");
    } else {
      setValidationError(null);
    }

    setIsConfirmModalOpen(true);
  };

  // 8. 모달 내에서 최종 '주문 생성 단계로 이동' 클릭
  const handleConfirmEnrollment = async () => {
    if (!validationResult?.isValid) return;

    setIsSubmitting(true);
    try {
      // 멱등성 키 생성: 유저ID + 선택 과목 정렬 목록의 조합 (중복 클릭 시 동일 주문 반환)
      const sortedIds = selectedCourses
        .map((c) => Number(c.순번 || c.id))
        .sort((a, b) => a - b);
      const idempotencyKey = `idemp_${user?.id}_${sortedIds.join("-")}_${Date.now().toString().slice(0, -4)}`;

      // 서버 트랜잭션 기반 주문 생성 API 호출 (가격 재계산 + orders/order_items 저장)
      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseIds: sortedIds,
          idempotencyKey,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setValidationError(data.message || "주문 생성에 실패했습니다.");
        showToast(data.message || "주문 생성 실패");
        return;
      }

      setIsConfirmModalOpen(false);
      showToast(data.message || "주문이 성공적으로 생성되었습니다. 결제 페이지로 이동합니다.");
      
      // 결제 단계(/checkout)로 이동
      router.push(`/checkout?orderId=${data.orderId}`);
    } catch (err: any) {
      setValidationError("서버와 통신하는 도중 오류가 발생했습니다.");
      showToast("네트워크 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans">
      {/* 1. 좌측 사이드바 유지 */}
      <Suspense fallback={<div className="w-64 min-h-screen bg-[#141416]" />}>
        <SidebarMenu />
      </Suspense>

      {/* 2. 우측 장바구니 메인 콘텐츠 */}
      <main className="flex-1 px-8 py-7 overflow-y-auto max-w-[1600px]">
        {/* 상단 네비게이션: 오른쪽 상단 로그인 프로필 / 장바구니 뱃지 포함 */}
        <TopNavBar />

        {/* 페이지 상단: '내 장바구니' 제목 및 브레드크럼 */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
              <Link href="/" className="hover:text-zinc-900 transition-colors flex items-center gap-1">
                <ArrowLeft className="h-3.5 w-3.5" />
                홈으로 돌아가기
              </Link>
              <span>/</span>
              <span className="text-zinc-800 font-medium">장바구니</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-xs">
                <ShoppingCart className="h-4.5 w-4.5" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900">내 장바구니</h1>
              {user && (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700">
                  담긴 교과목 {cartCount}개
                </span>
              )}
            </div>
          </div>

          {/* 비공식 안내 배지 */}
          <div className="text-xs text-zinc-400 bg-zinc-100/80 px-3 py-1.5 rounded-xl border border-zinc-200/60 max-w-sm">
            💡 모의 수강신청 플래너 시스템 (최대 {ENROLLMENT_CONFIG.MAX_CREDITS}학점)
          </div>
        </div>

        {/* 1. 로그인 로딩 중일 때 스켈레톤 */}
        {isAuthLoading ? (
          <div className="max-w-md mx-auto my-16 space-y-4">
            <div className="h-48 rounded-3xl bg-zinc-200/60 animate-pulse" />
          </div>
        ) : !user ? (
          /* 2. 로그인하지 않은 사용자가 /cart에 접근했을 때의 로그인 안내 화면 */
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-12 sm:p-16 text-center text-zinc-500 max-w-md mx-auto my-12 shadow-sm animate-in fade-in zoom-in-95 duration-150">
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
              장바구니에 담긴 교과목을 확인하고 수강신청을 진행하시려면 Google 계정으로 로그인해 주세요.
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
        ) : cartItems.length === 0 ? (
          /* 3. 장바구니에 담긴 교과목이 없을 때의 빈 장바구니 화면 */
          <div className="rounded-3xl border border-zinc-200/90 bg-white p-12 sm:p-16 text-center text-zinc-400 max-w-md mx-auto my-12 shadow-sm animate-in fade-in zoom-in-95 duration-150">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-50 border border-zinc-100 text-zinc-400 mb-4 shadow-2xs">
              <ShoppingCart className="h-7 w-7 text-zinc-400" />
            </div>

            <h2 className="text-xl font-bold text-zinc-800 tracking-tight">
              장바구니가 비어 있습니다.
            </h2>
            <p className="text-xs text-zinc-400 mt-2 mb-7 leading-relaxed">
              수강을 희망하는 교과목을 탐색하고 장바구니에 담아보세요.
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
          /* 4. 장바구니 아이템이 존재할 때 */
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
            {/* 좌측 3열: 전체 선택 툴바 + 교과목 카드 그리드 */}
            <div className="xl:col-span-3 space-y-4">
              {/* 전체 선택 / 해제 컨트롤 바 */}
              <div className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-5 py-3.5 shadow-2xs">
                <button
                  type="button"
                  onClick={handleToggleSelectAll}
                  className="flex items-center gap-2.5 text-xs font-bold text-zinc-800 hover:text-black transition-colors cursor-pointer select-none"
                >
                  {isAllSelected ? (
                    <CheckSquare className="h-4.5 w-4.5 text-zinc-900" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-zinc-400" />
                  )}
                  <span>
                    전체 선택 ({selectedCourses.length} / {validCourses.length})
                  </span>
                </button>

                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-3 text-zinc-500">
                    <span>선택된 과목: <strong className="text-zinc-900">{selectedCourses.length}개</strong></span>
                    <span>·</span>
                    <span>선택 학점: <strong className="text-zinc-900">{selectedCredits}학점</strong></span>
                  </div>

                  <div className="h-3.5 w-px bg-zinc-200" />

                  {/* 선택 삭제 버튼 */}
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    disabled={isDeletingSelected || isClearing || selectedCourses.length === 0}
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-rose-600 hover:bg-zinc-100 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:hover:text-zinc-700 disabled:hover:bg-transparent"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{isDeletingSelected ? "삭제 중..." : `선택 삭제 (${selectedCourses.length})`}</span>
                  </button>

                  <div className="h-3.5 w-px bg-zinc-200" />

                  {/* 전체 삭제 버튼 */}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={isClearing || isDeletingSelected || cartItems.length === 0}
                    className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <span>{isClearing ? "삭제 중..." : "전체 삭제"}</span>
                  </button>
                </div>
              </div>

              {/* 교과목 카드 그리드 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {validCourses.map((course) => {
                  const courseId = Number(course.순번 || course.id);
                  const isSelected = selectedIds.has(courseId);

                  return (
                    <CartCourseCard
                      key={courseId}
                      course={course}
                      isSelected={isSelected}
                      onToggleSelect={handleToggleSelectCourse}
                      onDetailClick={(c) => setSelectedCourse(c)}
                    />
                  );
                })}
              </div>

              {/* 하단 고정/플로팅 수강신청 액션 바 */}
              <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-900 text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900">
                      선택된 교과목 ({selectedCourses.length}개) 수강신청
                    </h3>
                    <p className="text-xs text-zinc-500">
                      선택 학점: <strong className="text-zinc-900">{selectedCredits}학점</strong> (최대 {ENROLLMENT_CONFIG.MAX_CREDITS}학점)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleOpenEnrollModal}
                    disabled={selectedCourses.length === 0}
                    className={`w-full sm:w-auto flex items-center justify-center gap-2 rounded-2xl px-7 py-3 text-xs font-bold shadow-xs transition-all ${
                      selectedCourses.length === 0
                        ? "bg-zinc-200 text-zinc-400 cursor-not-allowed"
                        : "bg-zinc-900 text-white hover:bg-black active:scale-[0.99] cursor-pointer"
                    }`}
                  >
                    <span>선택 과목 수강신청 ({selectedCourses.length})</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 우측 1열: 수강신청 실시간 요약 패널 */}
            <div className="xl:col-span-1">
              <CartSummary
                selectedCount={selectedCourses.length}
                selectedCredits={selectedCredits}
                selectedPrice={selectedPrice}
                onOpenEnrollModal={handleOpenEnrollModal}
              />
            </div>
          </div>
        )}
      </main>

      {/* '자세히' 버튼 또는 교과목명 클릭 시 나타나는 상세 모달 */}
      <CourseDetailModal
        course={selectedCourse}
        onClose={() => setSelectedCourse(null)}
      />

      {/* 5~10. 수강신청 확인 모달 팝업 (검증, 중복체크, 시간표 충돌, 주문 단계 이동) */}
      <EnrollmentConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        selectedCourses={selectedCourses}
        totalCredits={selectedCredits}
        totalPrice={selectedPrice}
        unassignedCourses={validationResult?.conflictResult.unassignedCourses || []}
        onConfirm={handleConfirmEnrollment}
        isSubmitting={isSubmitting}
        errorMessage={validationError}
      />
    </div>
  );
}
