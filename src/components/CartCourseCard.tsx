"use client";

import { useState } from "react";
import { Course } from "@/types/course";
import { Clock, User, Users, Award, BookCheck, Trash2, Loader2, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface CartCourseCardProps {
  course: Course;
  isSelected: boolean;
  onToggleSelect: (courseId: number) => void;
  onDetailClick?: (course: Course) => void;
}

export default function CartCourseCard({
  course,
  isSelected,
  onToggleSelect,
  onDetailClick,
}: CartCourseCardProps) {
  const { removeFromCart } = useCart();
  const [isDeleting, setIsDeleting] = useState(false);
  const courseId = Number(course.순번 || course.id);

  // 시간표 텍스트 정리
  const rawSchedule = course["시간표(교시)"] || course["시간표(시간)"] || "시간 미정";
  const displaySchedule = rawSchedule.includes(":")
    ? rawSchedule.split(":").slice(1).join(":").replace("]", "").trim()
    : rawSchedule.trim();

  // 수강가격 포맷팅
  const formattedPrice = course.수강가격
    ? `₩${Number(course.수강가격).toLocaleString()}`
    : "무료 / 가격 미정";

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDeleting) return;

    setIsDeleting(true);
    try {
      await removeFromCart(courseId);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isSelected
          ? "border-zinc-900 ring-2 ring-zinc-900/10 shadow-sm"
          : "border-zinc-200/90 hover:border-zinc-300"
      } ${isDeleting ? "opacity-50 pointer-events-none" : ""}`}
    >
      <div>
        {/* 상단: 체크박스 + 이수구분 & 이수영역 태그 및 자세히 버튼 */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            {/* 1. 개별 선택 체크박스 */}
            <button
              type="button"
              onClick={() => onToggleSelect(courseId)}
              className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all cursor-pointer ${
                isSelected
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white hover:border-zinc-400"
              }`}
              title={isSelected ? "선택 해제" : "수강신청 대상으로 선택"}
            >
              {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {course.이수구분} &gt; {course.이수영역}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onDetailClick?.(course)}
            className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 transition-colors px-2 py-0.5 rounded-md hover:bg-zinc-100 cursor-pointer"
          >
            자세히 &rarr;
          </button>
        </div>

        {/* 대형 교과목명 타이틀 (클릭 시 상세 모달) */}
        <h3
          onClick={() => onDetailClick?.(course)}
          className="text-lg font-bold text-zinc-900 tracking-tight leading-snug line-clamp-1 group-hover:text-black cursor-pointer hover:underline underline-offset-4"
          title={course.교과목명}
        >
          {course.교과목명}
        </h3>

        {/* 담당교수 및 학수번호 */}
        <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
          <User className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
          <span className="font-medium text-zinc-700">{course.담당교수 || "담당교수 미정"}</span>
          <span className="text-zinc-300">·</span>
          <span className="font-mono text-zinc-400">#{course.학수번호}</span>
        </div>

        {/* 상세 메타 정보 박스 */}
        <div className="mt-4 rounded-xl bg-zinc-50/90 border border-zinc-100 p-3 space-y-2 text-xs">
          {/* 수강가격 */}
          <div className="flex items-center justify-between text-zinc-700 pb-1 border-b border-zinc-200/50">
            <span className="flex items-center gap-1.5 text-zinc-500 font-medium">
              <span className="text-xs font-bold text-emerald-600">₩</span>
              수강가격
            </span>
            <span className="font-bold text-emerald-600 text-sm">{formattedPrice}</span>
          </div>

          {/* 시간표 */}
          <div className="flex items-center justify-between text-zinc-600">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              시간표
            </span>
            <span
              className={`font-medium text-right truncate max-w-[140px] ${
                rawSchedule === "시간 미정" ? "text-amber-600 font-semibold" : "text-zinc-800"
              }`}
              title={rawSchedule}
            >
              {displaySchedule}
            </span>
          </div>

          {/* 학점 */}
          <div className="flex items-center justify-between text-zinc-600">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <BookCheck className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              학점
            </span>
            <span className="font-semibold text-zinc-900">{course.학점}학점</span>
          </div>

          {/* 수강정원 */}
          <div className="flex items-center justify-between text-zinc-600">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <Users className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              수강정원
            </span>
            <span className="font-medium text-zinc-800">{course.정원}명</span>
          </div>

          {/* 성적평가 */}
          <div className="flex items-center justify-between border-t border-zinc-200/60 pt-2 text-zinc-700">
            <span className="flex items-center gap-1.5 text-zinc-500 font-medium">
              <Award className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              성적평가
            </span>
            <span className="font-semibold text-zinc-900 text-xs px-1.5 py-0.5 rounded bg-white border border-zinc-200">
              {course.성적평가 || "상대평가"}
            </span>
          </div>
        </div>
      </div>

      {/* 카드 하단: '삭제' 버튼 */}
      <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white py-2 text-xs font-semibold text-zinc-700 shadow-2xs hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 active:scale-[0.99] transition-all cursor-pointer"
        >
          {isDeleting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-rose-500" />
              <span>삭제 중...</span>
            </>
          ) : (
            <>
              <Trash2 className="h-3.5 w-3.5 text-zinc-400 hover:text-rose-500" />
              <span>삭제</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
