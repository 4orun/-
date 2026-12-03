"use client";

import { useCart } from "@/context/CartContext";
import { formatCurrencyKRW } from "@/utils/format";
import { ENROLLMENT_CONFIG } from "@/constants/enrollment";
import { BookOpen, GraduationCap, CreditCard, Sparkles, CheckCircle2 } from "lucide-react";

interface CartSummaryProps {
  selectedCount: number;
  selectedCredits: number;
  selectedPrice: number;
  onOpenEnrollModal: () => void;
}

export default function CartSummary({
  selectedCount,
  selectedCredits,
  selectedPrice,
  onOpenEnrollModal,
}: CartSummaryProps) {
  const { cartCount } = useCart();

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs space-y-6 sticky top-6">
      {/* 헤더 */}
      <div className="flex items-center gap-2.5 pb-2 border-b border-zinc-100">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-zinc-900 tracking-tight">
            수강신청 요약
          </h2>
          <p className="text-[11px] text-zinc-400">
            선택한 과목 기준 실시간 학점 및 수강료
          </p>
        </div>
      </div>

      {/* 요약 항목 리스트 (선택 항목 실시간 계산) */}
      <div className="space-y-4 text-xs">
        {/* 1. 총 교과목 수 (선택 / 담긴 전체) */}
        <div className="flex items-center justify-between text-zinc-600 p-2.5 rounded-xl bg-zinc-50/70 border border-zinc-100/80">
          <span className="flex items-center gap-2 text-zinc-700 font-medium">
            <BookOpen className="h-4 w-4 text-zinc-400" />
            선택 교과목 수
          </span>
          <div className="text-right">
            <span className="font-bold text-zinc-900 text-sm">
              {selectedCount}개
            </span>
            <span className="text-[10px] text-zinc-400 block">
              (전체 {cartCount}개 중)
            </span>
          </div>
        </div>

        {/* 2. 선택 신청 학점 */}
        <div className="flex items-center justify-between text-zinc-600 p-2.5 rounded-xl bg-zinc-50/70 border border-zinc-100/80">
          <span className="flex items-center gap-2 text-zinc-700 font-medium">
            <GraduationCap className="h-4 w-4 text-zinc-400" />
            선택 신청 학점
          </span>
          <div className="text-right">
            <span className={`font-bold text-sm ${selectedCredits > ENROLLMENT_CONFIG.MAX_CREDITS ? "text-rose-600" : "text-zinc-900"}`}>
              {selectedCredits}학점
            </span>
            <span className="text-[10px] text-zinc-400 block">
              (최대 {ENROLLMENT_CONFIG.MAX_CREDITS}학점)
            </span>
          </div>
        </div>

        {/* 3. 총 수강가격 */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100/90 text-emerald-950">
          <div>
            <span className="font-bold text-xs text-emerald-900 block">
              선택 과목 수강가격
            </span>
            <span className="text-[10px] text-emerald-600 font-medium">
              실시간 합산 금액
            </span>
          </div>
          <span className="font-bold text-emerald-600 text-lg tracking-tight">
            {formatCurrencyKRW(selectedPrice)}
          </span>
        </div>
      </div>

      {/* 신청 액션 버튼 */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onOpenEnrollModal}
          disabled={selectedCount === 0}
          className={`w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-bold shadow-xs transition-all ${
            selectedCount === 0
              ? "bg-zinc-200 text-zinc-400 cursor-not-allowed"
              : "bg-zinc-900 text-white hover:bg-black active:scale-[0.99] cursor-pointer"
          }`}
        >
          <CreditCard className="h-4 w-4" />
          <span>선택 과목 수강신청 ({selectedCount})</span>
        </button>

        <div className="mt-3 flex items-start gap-1.5 text-[11px] text-zinc-400 leading-relaxed px-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-zinc-400 shrink-0 mt-0.5" />
          <span>
            {ENROLLMENT_CONFIG.DISCLAIMER_MESSAGE}
          </span>
        </div>
      </div>
    </div>
  );
}
