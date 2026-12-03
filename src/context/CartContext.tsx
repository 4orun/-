"use client";

import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { CartItem } from "@/types/cart";
import { Course } from "@/types/course";
import { parseSafeNumber } from "@/utils/format";

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  totalCredits: number;
  totalPrice: number;
  isLoading: boolean;
  pendingCourseIds: Set<number>;
  toastMessage: string | null;
  isLoginModalOpen: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  showToast: (msg: string) => void;
  addToCart: (course: Course) => Promise<boolean>;
  removeFromCart: (courseId: number | string) => Promise<boolean>;
  removeSelectedFromCart: (courseIds: (number | string)[]) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  isInCart: (courseId: number | string) => boolean;
  isPending: (courseId: number | string) => boolean;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient());
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // 진행 중인 교과목 ID 집합 (빠른 연속 클릭 및 중복 요청 방지용)
  const [pendingCourseIds, setPendingCourseIds] = useState<Set<number>>(new Set());
  // ref를 함께 두어 비동기 클로저 레이스 컨디션 차단
  const activeRequestsRef = useRef<Set<number>>(new Set());

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);

  const isPending = (courseId: number | string): boolean => {
    return pendingCourseIds.has(Number(courseId));
  };

  // 장바구니 목록 조회 (새로고침 / 계정 전환 / 로그인 시 호출)
  const refreshCart = async () => {
    if (!user) {
      setCartItems([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("cart_items")
        .select(`
          id,
          user_id,
          course_id,
          created_at,
          course:inu_courses (*)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("DB query failed:", error.message);
        showToast("장바구니 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }

      if (data) {
        // 교과목 데이터가 삭제된 경우(course가 null인 고아 레코드) 안전 필터링
        const validItems = (data as unknown as CartItem[]).filter(
          (item) => item.course && item.course["순번"]
        );
        setCartItems(validItems);
      }
    } catch (e: any) {
      console.error("Network or connection failure:", e);
      showToast("데이터베이스 연결에 실패했습니다. 네트워크 상태를 확인해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  // 계정 변경, 로그인, 로그아웃 감지
  useEffect(() => {
    // 진행 중인 요청 락 초기화
    activeRequestsRef.current.clear();
    setPendingCourseIds(new Set());

    if (user) {
      refreshCart();
    } else {
      setCartItems([]);
      setIsLoading(false);
    }
  }, [user?.id]);

  // 특정 교과목이 담겼는지 확인 (순번 기준 고유 식별)
  const isInCart = (courseId: number | string): boolean => {
    const idNum = Number(courseId);
    return cartItems.some((item) => Number(item.course_id) === idNum);
  };

  // 장바구니에 추가 (빠른 연속 클릭 방지 + 낙관적 UI + 트랜잭션 에러 복원)
  const addToCart = async (course: Course): Promise<boolean> => {
    // 1. 비로그인 상태 체크
    if (!user) {
      openLoginModal();
      showToast("장바구니를 이용하려면 로그인이 필요합니다.");
      return false;
    }

    const courseIdNum = Number(course.순번 || course.id);
    if (!courseIdNum) return false;

    // 2. 빠른 연속 클릭 방지: 이미 해당 교과목에 대한 비동기 요청이 진행 중이면 무시
    if (activeRequestsRef.current.has(courseIdNum)) {
      return false;
    }

    // 3. 이미 담긴 교과목인 경우 중복 저장 차단
    if (isInCart(courseIdNum)) {
      showToast("이미 장바구니에 담긴 교과목입니다.");
      return false;
    }

    // 요청 락(Lock) 획득
    activeRequestsRef.current.add(courseIdNum);
    setPendingCourseIds(new Set(activeRequestsRef.current));

    try {
      const { data, error } = await supabase
        .from("cart_items")
        .insert({
          user_id: user.id,
          course_id: courseIdNum,
        })
        .select(`
          id,
          user_id,
          course_id,
          created_at,
          course:inu_courses (*)
        `)
        .single();

      if (error) {
        if (error.code === "23505") {
          // DB UNIQUE 제약조건 위반
          showToast("이미 장바구니에 담긴 교과목입니다.");
        } else {
          showToast(`데이터베이스 오류가 발생했습니다: ${error.message}`);
        }
        return false;
      }

      if (data && data.course) {
        setCartItems((prev) => [data as unknown as CartItem, ...prev]);
        showToast("장바구니에 추가되었습니다.");
        return true;
      } else {
        showToast("해당 교과목 정보를 찾을 수 없습니다.");
        return false;
      }
    } catch (e: any) {
      console.error("Connection failure:", e);
      showToast("데이터베이스 연결에 실패했습니다. 네트워크를 확인해 주세요.");
      return false;
    } finally {
      // 락(Lock) 해제
      activeRequestsRef.current.delete(courseIdNum);
      setPendingCourseIds(new Set(activeRequestsRef.current));
    }
  };

  // 장바구니에서 제거 (연속 클릭 방지 + 에러 시 상태 보존)
  const removeFromCart = async (courseId: number | string): Promise<boolean> => {
    if (!user) {
      showToast("로그인 후 이용 가능합니다.");
      return false;
    }
    const courseIdNum = Number(courseId);

    // 빠른 연속 클릭 방지
    if (activeRequestsRef.current.has(courseIdNum)) {
      return false;
    }

    activeRequestsRef.current.add(courseIdNum);
    setPendingCourseIds(new Set(activeRequestsRef.current));

    try {
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id)
        .eq("course_id", courseIdNum);

      if (error) {
        showToast(`삭제 실패: ${error.message}`);
        return false;
      }

      // 성공 시에만 로컬 상태에서 제거
      setCartItems((prev) => prev.filter((item) => Number(item.course_id) !== courseIdNum));
      showToast("장바구니에서 삭제되었습니다.");
      return true;
    } catch (e: any) {
      console.error("Connection error on remove:", e);
      showToast("데이터베이스 연결 실패로 삭제하지 못했습니다. 기존 데이터가 유지됩니다.");
      return false;
    } finally {
      activeRequestsRef.current.delete(courseIdNum);
      setPendingCourseIds(new Set(activeRequestsRef.current));
    }
  };

  // 장바구니 선택 항목 삭제
  const removeSelectedFromCart = async (courseIds: (number | string)[]): Promise<boolean> => {
    if (!user) {
      showToast("로그인 후 이용 가능합니다.");
      return false;
    }

    const numIds = courseIds.map((id) => Number(id)).filter((id) => !isNaN(id) && id > 0);
    if (numIds.length === 0) {
      showToast("삭제할 항목을 선택해 주세요.");
      return false;
    }

    try {
      setIsLoading(true);
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id)
        .in("course_id", numIds);

      if (error) {
        showToast(`선택 삭제 실패: ${error.message}`);
        return false;
      }

      const idSet = new Set(numIds);
      setCartItems((prev) => prev.filter((item) => !idSet.has(Number(item.course_id))));
      showToast(`선택한 ${numIds.length}개 과목이 장바구니에서 삭제되었습니다.`);
      return true;
    } catch (e: any) {
      console.error("Connection error on removeSelectedFromCart:", e);
      showToast("데이터베이스 연결 실패로 선택 삭제하지 못했습니다.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 장바구니 전체 삭제
  const clearCart = async (): Promise<boolean> => {
    if (!user) {
      showToast("로그인 후 이용 가능합니다.");
      return false;
    }

    if (cartItems.length === 0) {
      return true;
    }

    try {
      setIsLoading(true);
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);

      if (error) {
        showToast(`전체 삭제 실패: ${error.message}`);
        return false;
      }

      setCartItems([]);
      showToast("장바구니가 모두 비워졌습니다.");
      return true;
    } catch (e: any) {
      console.error("Connection error on clearCart:", e);
      showToast("데이터베이스 연결 실패로 전체 삭제하지 못했습니다.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 총 학점 및 총 수강가격 계산 (유효한 course 데이터만 안전하게 집계)
  const { totalCredits, totalPrice } = useMemo(() => {
    return cartItems.reduce(
      (acc, item) => {
        if (!item.course) return acc;
        const credit = parseSafeNumber(item.course.학점);
        const price = parseSafeNumber(item.course.수강가격);
        return {
          totalCredits: acc.totalCredits + credit,
          totalPrice: acc.totalPrice + price,
        };
      },
      { totalCredits: 0, totalPrice: 0 }
    );
  }, [cartItems]);

  const cartCount = cartItems.length;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        totalCredits,
        totalPrice,
        isLoading,
        pendingCourseIds,
        toastMessage,
        isLoginModalOpen,
        openLoginModal,
        closeLoginModal,
        showToast,
        addToCart,
        removeFromCart,
        removeSelectedFromCart,
        clearCart,
        isInCart,
        isPending,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
