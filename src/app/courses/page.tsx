import { Suspense } from "react";
import Link from "next/link";
import SidebarMenu from "@/components/SidebarMenu";
import TopNavBar from "@/components/TopNavBar";
import SearchHeader from "@/components/SearchHeader";
import CourseSectionList from "@/components/CourseSectionList";
import Pagination from "@/components/Pagination";
import { getCoursesList } from "@/lib/courses";
import { ArrowLeft, BookOpen, Search, User } from "lucide-react";

interface CoursesPageProps {
  searchParams: Promise<{
    division?: string;
    area?: string;
    type?: string;
    keyword?: string;
    page?: string;
  }>;
}

async function CoursesContent({ searchParams }: CoursesPageProps) {
  const params = await searchParams;
  const division = params.division || "";
  const area = params.area || "";
  const searchType = params.type || "courseName";
  const keyword = params.keyword || "";
  const page = parseInt(params.page || "1", 10);
  const pageSize = 24; // 4개씩 6줄 = 24개

  const { courses, totalCount, totalPages } = await getCoursesList({
    division,
    area,
    searchType,
    keyword,
    page,
    pageSize,
  });

  // 페이지 타이틀 생성
  let title = "전체 교과목";
  if (keyword) {
    const typeLabel = searchType === "professor" ? "담당교수" : "교과목명";
    title = `'${keyword}' ${typeLabel} 검색 결과`;
  } else if (area) {
    title = `${division} > ${area}`;
  } else if (division) {
    title = `${division}`;
  }

  // 기본 URL 생성 (페이지 이동 시 검색 필터 유지)
  const queryParams = new URLSearchParams();
  if (division) queryParams.set("division", division);
  if (area) queryParams.set("area", area);
  if (searchType) queryParams.set("type", searchType);
  if (keyword) queryParams.set("keyword", keyword);
  const baseUrl = `/courses?${queryParams.toString()}`;

  return (
    <div>
      {/* 결과 헤더 & 브레드크럼 */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
            <Link href="/" className="hover:text-zinc-900 transition-colors flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" />
              홈
            </Link>
            {division && (
              <>
                <span>/</span>
                <span>{division}</span>
              </>
            )}
            {area && (
              <>
                <span>/</span>
                <span>{area}</span>
              </>
            )}
            {keyword && (
              <>
                <span>/</span>
                <span className="text-zinc-800 font-medium">검색어: {keyword}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
              {searchType === "professor" ? (
                <User className="h-4 w-4" />
              ) : keyword ? (
                <Search className="h-4 w-4" />
              ) : (
                <BookOpen className="h-4 w-4" />
              )}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">{title}</h1>
            <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 text-xs font-semibold text-zinc-700">
              총 {totalCount.toLocaleString()}개 교과목
            </span>
          </div>
        </div>

        <div className="text-xs text-zinc-500">
          페이지당 24개 (4개씩 6줄) · 현재 <strong className="text-zinc-900">{page}</strong> / {totalPages || 1} 페이지
        </div>
      </div>

      {/* 교과목 카드 그리드 (4개씩 6줄 = 24개) */}
      {courses.length > 0 ? (
        <>
          <CourseSectionList courses={courses} />

          {/* 하단 페이지네이션 */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            baseUrl={baseUrl}
          />
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-16 text-center text-zinc-400">
          <p className="text-base font-medium text-zinc-600 mb-1">검색 결과가 없습니다.</p>
          <p className="text-xs text-zinc-400">
            다른 교과목명 또는 교수명을 입력하거나 이수구분/이수영역 필터를 변경해 보세요.
          </p>
        </div>
      )}
    </div>
  );
}

function CoursesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-14 bg-zinc-200/60 rounded-xl animate-pulse" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-zinc-200/60 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function CoursesPage({ searchParams }: CoursesPageProps) {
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

        {/* 상단 검색바 */}
        <Suspense fallback={<div className="h-24 bg-white rounded-2xl mb-8" />}>
          <SearchHeader />
        </Suspense>

        {/* 교과목 목록 콘텐츠 */}
        <Suspense fallback={<CoursesSkeleton />}>
          <CoursesContent searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
