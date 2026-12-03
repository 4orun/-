"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function LoginModal() {
  const { isLoginModalOpen, closeLoginModal } = useCart();
  const { signInWithGoogle } = useAuth();

  // ESC 키로 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLoginModal();
    };
    if (isLoginModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLoginModalOpen, closeLoginModal]);

  if (!isLoginModalOpen) return null;

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (err: any) {
      alert("로그인 중 오류가 발생했습니다: " + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      {/* 배경 클릭 시 닫기 */}
      <div className="fixed inset-0" onClick={closeLoginModal} />

      {/* 모달 윈도우 */}
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-8 shadow-2xl border border-zinc-200 z-10 animate-in zoom-in-95 duration-150 text-center">
        {/* 상단 닫기 버튼 */}
        <button
          type="button"
          onClick={closeLoginModal}
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors cursor-pointer"
          title="닫기"
        >
          <X className="h-4 w-4" />
        </button>

        {/* 상단 Mascot.jpg 캐릭터 이미지 */}
        <div className="flex flex-col items-center justify-center pt-2 pb-4">
          <div className="relative h-24 w-24 overflow-hidden rounded-2xl bg-zinc-50 border border-zinc-100 shadow-xs flex items-center justify-center p-2 mb-4">
            <Image
              src="/Mascot.jpg"
              alt="INU 마스코트"
              width={96}
              height={96}
              className="object-contain"
              priority
            />
          </div>

          <h2 className="text-xl font-bold tracking-tight text-zinc-900">
            수강포털 로그인
          </h2>
          <p className="mt-1 text-xs text-zinc-500 max-w-[240px] leading-relaxed">
            Google 계정으로 간편하게 시작하고 교과목을 관리하세요.
          </p>
        </div>

        {/* 구글 로그인 버튼 */}
        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white py-3 px-4 text-xs font-semibold text-zinc-700 shadow-2xs hover:bg-zinc-50 hover:border-zinc-300 active:scale-[0.99] transition-all cursor-pointer"
          >
            {/* 공식 Google 로고 SVG */}
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
            <span>Google 계정으로 계속하기</span>
          </button>
        </div>

        {/* 약관 안내 */}
        <div className="mt-8 border-t border-zinc-100 pt-4 text-[11px] text-zinc-400">
          로그인 시 <span className="underline cursor-pointer hover:text-zinc-600">서비스 이용약관</span> 및{" "}
          <span className="underline cursor-pointer hover:text-zinc-600">개인정보 처리방침</span>에 동의하게 됩니다.
        </div>
      </div>
    </div>
  );
}
