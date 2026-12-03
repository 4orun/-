"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { COURSE_MENU_DATA, CourseCategory, SubMenuCourseCategory } from "@/constants/courseMenu";
import {
  ChevronDown,
  BookOpen,
  Sparkles,
  GraduationCap,
  Layers,
  Circle,
  Check
} from "lucide-react";

function SidebarMenuContent() {
  const searchParams = useSearchParams();
  const currentDivision = searchParams.get("division") || "";
  const currentArea = searchParams.get("area") || "";

  // 상위 메뉴 아코디언 열림 상태 (기본적으로 모두 열어둠)
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    basic: true,
    core: true,
    advanced: true,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case "basic":
        return <BookOpen className="w-4 h-4 text-zinc-400" />;
      case "core":
        return <Sparkles className="w-4 h-4 text-zinc-400" />;
      case "advanced":
        return <GraduationCap className="w-4 h-4 text-zinc-400" />;
      default:
        return <Layers className="w-4 h-4 text-zinc-400" />;
    }
  };

  return (
    <aside className="w-64 min-h-screen bg-[#141416] text-[#E4E4E7] flex flex-col border-r border-[#27272A] p-4 select-none shrink-0 sticky top-0 h-screen">
      {/* 최상단 헤더 */}
      <div className="flex items-center pb-4 border-b border-[#27272A] px-2 mb-4">
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
          <span className="font-semibold text-sm tracking-tight text-white">강의 탐색</span>
        </Link>
      </div>

      {/* 이수구분 & 이수영역 메뉴 섹션 */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
        <div className="flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          <span>교과 과정 (이수구분)</span>
          {(currentDivision || currentArea) && (
            <Link
              href="/"
              className="text-[10px] text-zinc-400 hover:text-white transition-colors"
            >
              전체 홈
            </Link>
          )}
        </div>

        {COURSE_MENU_DATA.map((cat) => {
          const isOpen = !!openSections[cat.id];
          const isCategoryActive = currentDivision === cat.name && !currentArea;

          return (
            <div key={cat.id} className="space-y-1">
              {/* 상위 메뉴: 이수구분 */}
              <div className="flex items-center justify-between rounded-lg hover:bg-[#202024] group pr-2">
                <Link
                  href={`/courses?division=${encodeURIComponent(cat.name)}`}
                  className={`flex-1 flex items-center gap-2.5 px-2.5 py-2 text-xs font-medium transition-colors ${
                    isCategoryActive
                      ? "text-white font-semibold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  {getCategoryIcon(cat.id)}
                  <span className="group-hover:translate-x-0.5 transition-transform duration-150">
                    {cat.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                    {cat.subCategories.length}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleSection(cat.id)}
                  className="p-1 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  title="하위 영역 토글"
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </button>
              </div>

              {/* 하위 메뉴: 이수영역 */}
              {isOpen && (
                <div className="pl-6 pr-1 py-0.5 space-y-0.5 border-l border-zinc-800/80 ml-4 my-1">
                  {cat.subCategories.map((sub) => {
                    const isSelected = currentArea === sub.name;
                    return (
                      <Link
                        key={sub.id}
                        href={`/courses?division=${encodeURIComponent(
                          cat.name
                        )}&area=${encodeURIComponent(sub.name)}`}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors group ${
                          isSelected
                            ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                            : "text-zinc-400 hover:text-zinc-100 hover:bg-[#232328]"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Circle
                            className={`w-1.5 h-1.5 shrink-0 ${
                              isSelected
                                ? "fill-zinc-950 text-zinc-950"
                                : "fill-zinc-600 text-zinc-600 group-hover:fill-zinc-400"
                            }`}
                          />
                          <span className="truncate">{sub.name}</span>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-zinc-950 ml-1 shrink-0" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export default function SidebarMenu() {
  return (
    <Suspense
      fallback={
        <aside className="w-64 min-h-screen bg-[#141416] text-[#E4E4E7] flex flex-col border-r border-[#27272A] p-4 shrink-0 sticky top-0 h-screen" />
      }
    >
      <SidebarMenuContent />
    </Suspense>
  );
}
