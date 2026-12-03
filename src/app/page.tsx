import { Suspense } from "react";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import SearchHeader from "@/components/SearchHeader";
import CourseSectionList from "@/components/CourseSectionList";
import { getRandomCoursesByCategory } from "@/lib/courses";
import { Sparkles, BookOpen, GraduationCap, Plus } from "lucide-react";
import Link from "next/link";

// 1. 기초교양 섹션 비동기 컴포넌트
async function BasicCoursesSection() {
  const courses = await getRandomCoursesByCategory("기초교양", 8);
  return (
    <CourseSectionList
      courses={courses}
      subtitle="기초교양 필수 및 추천 과목 목록입니다."
    />
  );
}

// 2. 핵심교양 섹션 비동기 컴포넌트
async function CoreCoursesSection() {
  const courses = await getRandomCoursesByCategory("핵심교양", 8);
  return (
    <CourseSectionList
      courses={courses}
      subtitle="인문, 사회, 과학기술 등 핵심 영역별 추천 과목입니다."
    />
  );
}

// 3. 심화교양 섹션 비동기 컴포넌트
async function AdvancedCoursesSection() {
  const courses = await getRandomCoursesByCategory("심화교양", 8);
  return (
    <CourseSectionList
      courses={courses}
      subtitle="전공 연계 및 깊이 있는 소양을 기르는 심화 과목입니다."
    />
  );
}

// 로딩 스켈레톤 (4개씩 2줄 = 8개)
function CourseSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="h-64 rounded-2xl border border-zinc-200/80 bg-white p-5 animate-pulse flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="h-4 w-20 rounded bg-zinc-200" />
            <div className="h-6 w-3/4 rounded bg-zinc-200" />
            <div className="h-3 w-1/2 rounded bg-zinc-100" />
            <div className="h-20 rounded-xl bg-zinc-100" />
          </div>
          <div className="h-9 rounded-xl bg-zinc-200" />
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans">
      {/* 1. 좌측 사이드바 메뉴 */}
      <Suspense fallback={<div className="w-64 min-h-screen bg-[#141416]" />}>
        <SidebarMenu />
      </Suspense>

      {/* 2. 우측 메인 콘텐츠 영역 */}
      <main className="flex-1 px-8 py-7 overflow-y-auto max-w-[1600px]">
        {/* 우측 상단 네비게이션 바 (로그인 버튼 포함) */}
        <TopNavBar />

        {/* 상단 검색 영역 */}
        <Suspense fallback={<div className="h-24 bg-white rounded-2xl mb-8" />}>
          <SearchHeader />
        </Suspense>

        <div className="space-y-12 pb-16">
          {/* 섹션 1: 학문의 기초 (기초교양) */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-zinc-900 tracking-tight">학문의 기초</h2>
                  <Link
                    href="/courses?division=기초교양"
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all shadow-2xs group"
                    title="학문의 기초 전체 교과목 보기"
                  >
                    <Plus className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                  </Link>
                </div>
              </div>
              <Link
                href="/courses?division=기초교양"
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                전체보기 &rarr;
              </Link>
            </div>

            <Suspense fallback={<CourseSkeletonGrid />}>
              <BasicCoursesSection />
            </Suspense>
          </section>

          {/* 섹션 2: 핵심교양 */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-zinc-900 tracking-tight">핵심교양</h2>
                  <Link
                    href="/courses?division=핵심교양"
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all shadow-2xs group"
                    title="핵심교양 전체 교과목 보기"
                  >
                    <Plus className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                  </Link>
                </div>
              </div>
              <Link
                href="/courses?division=핵심교양"
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                전체보기 &rarr;
              </Link>
            </div>

            <Suspense fallback={<CourseSkeletonGrid />}>
              <CoreCoursesSection />
            </Suspense>
          </section>

          {/* 섹션 3: 심화교양 */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-zinc-900 tracking-tight">심화교양</h2>
                  <Link
                    href="/courses?division=심화교양"
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-all shadow-2xs group"
                    title="심화교양 전체 교과목 보기"
                  >
                    <Plus className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                  </Link>
                </div>
              </div>
              <Link
                href="/courses?division=심화교양"
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                전체보기 &rarr;
              </Link>
            </div>

            <Suspense fallback={<CourseSkeletonGrid />}>
              <AdvancedCoursesSection />
            </Suspense>
          </section>
        </div>
      </main>
    </div>
  );
}
