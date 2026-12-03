"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogIn, LogOut, User as UserIcon, ShoppingCart, Package, GraduationCap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function TopNavBar() {
  const [mounted, setMounted] = useState(false);
  const { user, profile, isLoading, signOut } = useAuth();
  const { cartCount, openLoginModal } = useCart();

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayName =
    profile?.name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "사용자";
  const avatarUrl =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture;

  return (
    <header className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-200/70">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          INU Course Portal
        </span>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">
          수강신청 및 교과목 열람
        </h1>
      </div>

      {/* 오른쪽 상단 액션 바: [장바구니 (N)] + [로그인/프로필] */}
      <div className="flex items-center gap-3">
        {/* 주문내역 버튼 */}
        <Link
          href="/my/orders"
          className="group relative inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 shadow-2xs hover:border-zinc-300 hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer"
          title="주문내역 보기"
        >
          <Package className="h-4 w-4 text-zinc-600 group-hover:text-zinc-900 transition-colors" />
          <span>주문내역</span>
        </Link>

        {/* 장바구니 버튼: 텍스트 옆에 괄호로 개수 표시 예시: '장바구니 (3)' */}
        <Link
          href="/cart"
          className="group relative inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 shadow-2xs hover:border-zinc-300 hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer"
          title="장바구니 보기"
        >
          <ShoppingCart className="h-4 w-4 text-zinc-600 group-hover:text-zinc-900 transition-colors" />
          <span>
            장바구니 {mounted && user ? `(${cartCount})` : "(0)"}
          </span>
        </Link>

        {/* 클라이언트 마운트 전 스켈레톤 */}
        {!mounted || isLoading ? (
          <div className="h-9 w-20 rounded-xl bg-zinc-200/60 animate-pulse" />
        ) : user ? (
          /* 로그인 상태: 사용자 프로필 사진 및 호버 시 팝오버 Signout 노출 */
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full p-1 pr-3 border border-zinc-200 bg-white hover:bg-zinc-50 transition-all cursor-pointer shadow-2xs group-hover:border-zinc-300"
            >
              <div className="relative h-7 w-7 overflow-hidden rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center shrink-0">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={displayName}
                    width={28}
                    height={28}
                    className="object-cover"
                  />
                ) : (
                  <UserIcon className="h-4 w-4 text-zinc-500" />
                )}
              </div>
              <span className="text-xs font-semibold text-zinc-800 max-w-[120px] truncate">
                {displayName}
              </span>
            </button>

            {/* 호버 시 아래에 나타나는 팝오버 (Signout) */}
            <div className="absolute right-0 top-full pt-1.5 hidden group-hover:block z-40 animate-in fade-in zoom-in-95 duration-150">
              <div className="w-56 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl">
                {/* 사용자 정보 요약 */}
                <div className="px-3 py-2 border-b border-zinc-100">
                  <p className="text-xs font-bold text-zinc-900 truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {user.email}
                  </p>
                </div>

                {/* 메뉴 링크: 내 주문내역, 수강신청 내역 */}
                <div className="py-1 border-b border-zinc-100">
                  <Link
                    href="/my/orders"
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors"
                  >
                    <Package className="h-3.5 w-3.5 text-zinc-400" />
                    <span>내 주문내역</span>
                  </Link>
                  <Link
                    href="/cart"
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-zinc-400" />
                    <span>수강신청 내역</span>
                  </Link>
                </div>

                {/* 호버 시 보이는 Signout (로그아웃) 버튼 */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => signOut()}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>로그아웃 (Sign out)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 비로그인 상태: 로그인 버튼 */
          <button
            type="button"
            onClick={openLoginModal}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 shadow-2xs hover:border-zinc-300 hover:bg-zinc-50 active:scale-95 transition-all cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5 text-zinc-500" />
            <span>로그인</span>
          </button>
        )}
      </div>
    </header>
  );
}
