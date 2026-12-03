"use client";

import { Course } from "@/types/course";
import { formatCurrencyKRW } from "@/utils/format";
import { ENROLLMENT_CONFIG } from "@/constants/enrollment";
import { X, AlertTriangle, BookCheck, ShieldCheck, ArrowRight, Loader2, Info } from "lucide-react";

interface EnrollmentConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCourses: Course[];
  totalCredits: number;
  totalPrice: number;
  unassignedCourses: Course[];
  onConfirm: () => void;
  isSubmitting: boolean;
  errorMessage?: string | null;
}

export default function EnrollmentConfirmModal({
  isOpen,
  onClose,
  selectedCourses,
  totalCredits,
  totalPrice,
  unassignedCourses,
  onConfirm,
  isSubmitting,
  errorMessage,
}: EnrollmentConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={isSubmitting ? undefined : onClose} />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl border border-zinc-200 z-10 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150">
        {/* 상단 헤더 */}
        <div className="flex items-start justify-between border-b border-zinc-100 px-6 py-5 bg-zinc-50/70">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-xs">
              <BookCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 tracking-tight">
                수강신청 확인
              </h2>
              <p className="text-[11px] text-zinc-400">
                선택한 {selectedCourses.length}개 과목의 신청 내역을 확인해 주세요.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 본문: 선택 과목 리스트 및 요약 */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* 에러 메시지 알림 (중복 신청, 시간표 충돌 등) */}
          {errorMessage && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed font-medium">
                {errorMessage}
              </div>
            </div>
          )}

          {/* 시간 미정 교과목 안내 문구 */}
          {unassignedCourses.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50/80 border border-amber-200/90 p-3.5 text-xs text-amber-900">
              <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold">시간표 미지정 안내: </span>
                선택한 강좌 중 {unassignedCourses.map((c) => `'${c.교과목명}'`).join(", ")}은(는) 시간표가 미정으로, 충돌 검사에서 제외되었습니다.
              </div>
            </div>
          )}

          {/* 선택된 교과목 목록 리스트 */}
          <div>
            <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              신청 대상 교과목 ({selectedCourses.length}개)
            </div>
            <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200 bg-zinc-50/40 overflow-hidden">
              {selectedCourses.map((c) => (
                <div key={c.순번 || c.id} className="p-3 text-xs flex items-center justify-between">
                  <div className="space-y-0.5 max-w-[260px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-zinc-200/70 text-zinc-700">
                        {c.이수구분}
                      </span>
                      <span className="font-bold text-zinc-900 truncate" title={c.교과목명}>
                        {c.교과목명}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      {c.담당교수 || "담당교수 미정"} · {c["시간표(교시)"] || "시간 미정"}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="font-semibold text-zinc-900 text-xs block">
                      {c.학점}학점
                    </span>
                    <span className="font-bold text-emerald-600 text-xs">
                      {formatCurrencyKRW(c.수강가격 || 0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 총액 및 학점 요약 */}
          <div className="rounded-2xl bg-zinc-50 border border-zinc-200/80 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between text-zinc-600">
              <span>총 신청 과목</span>
              <span className="font-bold text-zinc-900">{selectedCourses.length}과목</span>
            </div>
            <div className="flex items-center justify-between text-zinc-600">
              <span>총 신청 학점</span>
              <span className="font-bold text-zinc-900">
                {totalCredits}학점 <span className="text-zinc-400 font-normal">/ 최대 {ENROLLMENT_CONFIG.MAX_CREDITS}학점</span>
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-zinc-200 text-sm">
              <span className="font-bold text-zinc-900">총 수강가격</span>
              <span className="font-bold text-emerald-600 text-base">
                {formatCurrencyKRW(totalPrice)}
              </span>
            </div>
          </div>

          {/* 비공식 시스템 안내 고지 */}
          <div className="rounded-xl bg-zinc-100/70 p-3 text-[11px] text-zinc-500 leading-relaxed flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-zinc-400 shrink-0 mt-0.5" />
            <span>{ENROLLMENT_CONFIG.DISCLAIMER_MESSAGE}</span>
          </div>
        </div>

        {/* 하단 버튼 바 */}
        <div className="border-t border-zinc-100 px-6 py-4 bg-zinc-50/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-zinc-300 px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting || !!errorMessage}
            className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all ${
              errorMessage
                ? "bg-zinc-300 cursor-not-allowed text-zinc-500"
                : isSubmitting
                ? "bg-zinc-800 text-zinc-300 cursor-wait"
                : "bg-zinc-900 hover:bg-black active:scale-[0.99] cursor-pointer"
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>검증 및 주문 생성 중...</span>
              </>
            ) : (
              <>
                <span>주문 생성 단계로 이동</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
