"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

export default function Pagination({
  currentPage,
  totalPages,
  baseUrl,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  // 표시할 페이지 번호 계산 (현재 페이지 기준 최대 5개)
  const maxButtons = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
  let endPage = startPage + maxButtons - 1;

  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(1, endPage - maxButtons + 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  const createPageUrl = (page: number) => {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}page=${page}`;
  };

  return (
    <div className="flex items-center justify-center gap-1.5 pt-8 pb-12">
      {/* 이전 페이지 버튼 */}
      {currentPage > 1 ? (
        <Link
          href={createPageUrl(currentPage - 1)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors shadow-xs"
          title="이전 페이지"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-100 bg-zinc-50 text-zinc-300 cursor-not-allowed">
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}

      {/* 페이지 번호 목록 */}
      {startPage > 1 && (
        <>
          <Link
            href={createPageUrl(1)}
            className="flex h-9 min-w-9 px-3 items-center justify-center rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors shadow-xs"
          >
            1
          </Link>
          {startPage > 2 && <span className="px-1 text-zinc-400">...</span>}
        </>
      )}

      {pages.map((p) => {
        const isActive = p === currentPage;
        return isActive ? (
          <span
            key={p}
            className="flex h-9 min-w-9 px-3 items-center justify-center rounded-xl bg-zinc-900 text-xs font-bold text-white shadow-xs"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={createPageUrl(p)}
            className="flex h-9 min-w-9 px-3 items-center justify-center rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 transition-colors shadow-xs"
          >
            {p}
          </Link>
        );
      })}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="px-1 text-zinc-400">...</span>}
          <Link
            href={createPageUrl(totalPages)}
            className="flex h-9 min-w-9 px-3 items-center justify-center rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors shadow-xs"
          >
            {totalPages}
          </Link>
        </>
      )}

      {/* 다음 페이지 버튼 */}
      {currentPage < totalPages ? (
        <Link
          href={createPageUrl(currentPage + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors shadow-xs"
          title="다음 페이지"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-100 bg-zinc-50 text-zinc-300 cursor-not-allowed">
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </div>
  );
}
