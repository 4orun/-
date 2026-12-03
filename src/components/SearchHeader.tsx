"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, ChevronDown, Filter, X } from "lucide-react";
import { COURSE_MENU_DATA } from "@/constants/courseMenu";

export default function SearchHeader() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 기존 쿼리 파라미터에서 초기값 가져오기
  const [selectedDivision, setSelectedDivision] = useState<string>(
    searchParams.get("division") || ""
  );
  const [selectedArea, setSelectedArea] = useState<string>(
    searchParams.get("area") || ""
  );
  const [searchType, setSearchType] = useState<string>(
    searchParams.get("type") || "courseName"
  );
  const [keyword, setKeyword] = useState<string>(
    searchParams.get("keyword") || ""
  );

  // 선택된 이수구분에 따른 하위 이수영역 옵션 목록
  const currentCategory = COURSE_MENU_DATA.find((c) => c.name === selectedDivision);
  const availableSubCategories = currentCategory ? currentCategory.subCategories : [];

  // 검색 실행 함수
  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const params = new URLSearchParams();
    if (selectedDivision) params.set("division", selectedDivision);
    if (selectedArea) params.set("area", selectedArea);
    if (searchType) params.set("type", searchType);
    if (keyword.trim()) params.set("keyword", keyword.trim());
    params.set("page", "1"); // 검색 시 1페이지로 리셋

    // 검색 결과 페이지(/courses)로 이동
    router.push(`/courses?${params.toString()}`);
  };

  const handleClear = () => {
    setSelectedDivision("");
    setSelectedArea("");
    setSearchType("courseName");
    setKeyword("");
    router.push("/");
  };

  const hasFilter = selectedDivision || selectedArea || keyword.trim() || searchType !== "courseName";

  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-xs mb-8">
      <form onSubmit={handleSearch} className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* 1. 검색 대상 옵션 (교과목명 / 담당교수명) */}
        <div className="relative min-w-[130px]">
          <select
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            aria-label="검색 조건 선택"
            className="w-full appearance-none rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 py-2.5 pr-8 text-xs font-semibold text-zinc-800 hover:bg-zinc-100/70 focus:border-zinc-900 focus:bg-white focus:outline-none transition-colors cursor-pointer"
          >
            <option value="courseName">교과목명</option>
            <option value="professor">담당교수명</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        </div>

        {/* 2. 이수구분 선택 셀렉트 */}
        <div className="relative min-w-[140px]">
          <select
            value={selectedDivision}
            onChange={(e) => {
              setSelectedDivision(e.target.value);
              setSelectedArea(""); // 상위 변경 시 하위 초기화
            }}
            aria-label="이수구분 선택"
            className="w-full appearance-none rounded-xl border border-zinc-200 bg-zinc-50/60 px-3.5 py-2.5 pr-8 text-xs font-medium text-zinc-700 hover:bg-zinc-100/70 focus:border-zinc-900 focus:bg-white focus:outline-none transition-colors cursor-pointer"
          >
            <option value="">이수구분 (전체)</option>
            {COURSE_MENU_DATA.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        </div>

        {/* 3. 이수영역 선택 셀렉트 */}
        <div className="relative min-w-[150px]">
          <select
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            disabled={!selectedDivision}
            aria-label="이수영역 선택"
            className={`w-full appearance-none rounded-xl border border-zinc-200 px-3.5 py-2.5 pr-8 text-xs font-medium transition-colors cursor-pointer ${
              selectedDivision
                ? "bg-zinc-50/60 text-zinc-700 hover:bg-zinc-100/70 focus:border-zinc-900 focus:bg-white focus:outline-none"
                : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
            }`}
          >
            <option value="">이수영역 (전체)</option>
            {availableSubCategories.map((sub) => (
              <option key={sub.id} value={sub.name}>
                {sub.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
        </div>

        {/* 4. 검색 입력창 (기본: 교과목명 일부 또는 교수명) */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={
              searchType === "professor"
                ? "교수명을 입력하세요 (예: 윤영규, 김철수)"
                : "교과목명을 입력하세요 (예: 미학, 프로그래밍, 철학)"
            }
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50/60 py-2.5 pl-10 pr-24 text-xs font-medium text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-black transition-colors cursor-pointer"
          >
            검색
          </button>
        </div>

        {/* 검색 초기화 버튼 */}
        {hasFilter && (
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition-colors"
            title="검색 조건 초기화"
          >
            <X className="h-3.5 w-3.5" />
            초기화
          </button>
        )}
      </form>

      {/* 안내 태그 */}
      <div className="mt-3 flex items-center gap-2 text-[11px] text-zinc-400">
        <Filter className="h-3 w-3" />
        <span>
          기본은 <strong>교과목명</strong> 일부 검색이며, <strong>담당교수명</strong> 또는 <strong>이수구분/이수영역</strong> 옵션을 선택하여 원하는 강좌를 필터링할 수 있습니다.
        </span>
      </div>
    </div>
  );
}
