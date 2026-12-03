"use client";

import { useEffect } from "react";
import { Course } from "@/types/course";
import { X, BookOpen, Clock, MapPin, Award, DollarSign, Users, Layers, Globe, Check, Plus, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface CourseDetailModalProps {
  course: Course | null;
  onClose: () => void;
}

const COURSE_DETAIL_FIELDS: { key: keyof Course; label: string; icon?: any }[] = [
  { key: "이수구분", label: "이수구분", icon: BookOpen },
  { key: "이수영역", label: "이수영역", icon: Layers },
  { key: "학수번호", label: "학수번호" },
  { key: "교과목명", label: "교과목명" },
  { key: "교과목명(영문)", label: "교과목명 (영문)" },
  { key: "담당교수", label: "담당교수" },
  { key: "강의실", label: "강의실", icon: MapPin },
  { key: "시간표(교시)", label: "시간표 (교시)", icon: Clock },
  { key: "시간표(시간)", label: "시간표 (시간)", icon: Clock },
  { key: "교시유형", label: "교시유형" },
  { key: "수강가격", label: "수강가격", icon: DollarSign },
  { key: "단가", label: "단가" },
  { key: "학점", label: "학점" },
  { key: "시수", label: "시수" },
  { key: "이론", label: "이론" },
  { key: "실습", label: "실습" },
  { key: "정원", label: "수강 정원", icon: Users },
  { key: "수업구분", label: "수업구분" },
  { key: "수업유형", label: "수업유형" },
  { key: "성적평가", label: "성적평가", icon: Award },
  { key: "원어강의", label: "원어강의", icon: Globe },
];

export default function CourseDetailModal({ course, onClose }: CourseDetailModalProps) {
  const { addToCart, isInCart, isPending } = useCart();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!course) return null;

  const courseId = course.순번 || course.id;
  const isAdded = isInCart(courseId);
  const loading = isPending(courseId);

  const formatValue = (key: string | number, value: any) => {
    if (value === undefined || value === null || value === "") return "-";
    if (key === "수강가격" || key === "단가") {
      return `₩${Number(value).toLocaleString()}`;
    }
    if (key === "학점" || key === "시수" || key === "이론" || key === "실습") {
      return `${value}학점`;
    }
    if (key === "정원") {
      return `${value}명`;
    }
    return String(value);
  };

  const handleCartClick = async () => {
    if (loading) return;
    await addToCart(course);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl bg-white shadow-2xl border border-zinc-200 flex flex-col z-10 animate-in zoom-in-95 duration-150">
        {/* 상단 헤더 */}
        <div className="flex items-start justify-between border-b border-zinc-200 px-6 py-5 bg-zinc-50/70">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {course.이수구분} &gt; {course.이수영역}
              </span>
              <span className="text-xs font-mono text-zinc-400">#{course.학수번호}</span>
            </div>
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
              {course.교과목명}
            </h2>
            {course["교과목명(영문)"] && (
              <p className="text-xs text-zinc-500 font-medium mt-0.5">
                {course["교과목명(영문)"]}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 transition-colors cursor-pointer"
            title="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 상세 정보 테이블 / 그리드 */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            강의 상세 정보 (Supabase courses)
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {COURSE_DETAIL_FIELDS.map(({ key, label, icon: Icon }) => {
              const val = course[key];
              const isHighlight = key === "수강가격" || key === "교과목명" || key === "성적평가";

              return (
                <div
                  key={key}
                  className={`flex flex-col justify-between rounded-xl p-3 border text-xs transition-colors ${
                    isHighlight
                      ? "bg-zinc-50/90 border-zinc-300/80"
                      : "bg-white border-zinc-200/80 hover:bg-zinc-50/40"
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-zinc-500 mb-1">
                    {Icon && <Icon className="h-3.5 w-3.5 text-zinc-400 shrink-0" />}
                    <span className="font-medium">{label}</span>
                  </div>
                  <span
                    className={`font-semibold break-words ${
                      key === "수강가격"
                        ? "text-emerald-700 text-sm font-bold"
                        : "text-zinc-900"
                    }`}
                  >
                    {formatValue(key, val)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 모달 하단 액션 버튼 바 */}
        <div className="border-t border-zinc-200 px-6 py-4 bg-zinc-50/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
          >
            닫기
          </button>
          <button
            type="button"
            onClick={handleCartClick}
            disabled={loading}
            className={`flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-semibold shadow-xs transition-all cursor-pointer ${
              loading
                ? "bg-zinc-800 text-zinc-300 cursor-not-allowed opacity-80"
                : isAdded
                ? "bg-blue-600 text-white hover:bg-blue-700"
                : "bg-black text-white hover:bg-zinc-800"
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>처리 중...</span>
              </>
            ) : isAdded ? (
              <>
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>담기 완료</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>장바구니 담기</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
