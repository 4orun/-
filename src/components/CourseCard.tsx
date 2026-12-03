"use client";

import { Course } from "@/types/course";
import { Clock, User, Users, Award, BookCheck, Check, Plus, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface CourseCardProps {
  course: Course;
  onDetailClick?: (course: Course) => void;
}

export default function CourseCard({
  course,
  onDetailClick,
}: CourseCardProps) {
  const { addToCart, isInCart, isPending } = useCart();

  const courseId = course.순번 || course.id;
  const isAdded = isInCart(courseId);
  const loading = isPending(courseId);

  // 시간표 텍스트 정리
  const rawSchedule = course["시간표(교시)"] || course["시간표(시간)"] || "시간 미정";
  const displaySchedule = rawSchedule.includes(":")
    ? rawSchedule.split(":").slice(1).join(":").replace("]", "").trim()
    : rawSchedule.trim();

  // 수강가격 포맷팅
  const formattedPrice = course.수강가격
    ? `₩${Number(course.수강가격).toLocaleString()}`
    : "무료 / 가격 미정";

  const handleCartClick = () => {
    if (loading) return; // 중복 요청 방지
    addToCart(course);
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md">
      {/* 상단: 이수영역 태그 & '자세히' 버튼 */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {course.이수영역 || course.이수구분}
          </span>

          <button
            type="button"
            onClick={() => onDetailClick?.(course)}
            className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 transition-colors px-2 py-0.5 rounded-md hover:bg-zinc-100 cursor-pointer"
          >
            자세히 &rarr;
          </button>
        </div>

        {/* 대형 교과목명 타이틀 */}
        <h3
          className="text-lg font-bold text-zinc-900 tracking-tight leading-snug line-clamp-1 group-hover:text-black"
          title={course.교과목명}
        >
          {course.교과목명}
        </h3>

        {/* 교수명 및 학수번호 */}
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

          <div className="flex items-center justify-between text-zinc-600">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <Clock className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              시간표
            </span>
            <span className="font-medium text-zinc-800 text-right truncate max-w-[140px]" title={rawSchedule}>
              {displaySchedule}
            </span>
          </div>

          <div className="flex items-center justify-between text-zinc-600">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <BookCheck className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              학점
            </span>
            <span className="font-semibold text-zinc-900">{course.학점}학점</span>
          </div>

          <div className="flex items-center justify-between text-zinc-600">
            <span className="flex items-center gap-1.5 text-zinc-500">
              <Users className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              수강정원
            </span>
            <span className="font-medium text-zinc-800">{course.정원}명</span>
          </div>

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

      {/* 카드 하단 버튼: 추가 중 로딩 스피너 + 중복 클릭 방지 disabled */}
      <div className="mt-4 pt-3 border-t border-zinc-100">
        <button
          type="button"
          onClick={handleCartClick}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold shadow-xs transition-all cursor-pointer ${
            loading
              ? "bg-zinc-800 text-zinc-300 cursor-not-allowed opacity-80"
              : isAdded
              ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20"
              : "bg-black text-white hover:bg-zinc-800 active:scale-[0.99]"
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
  );
}
