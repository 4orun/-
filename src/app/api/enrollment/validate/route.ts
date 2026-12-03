import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Course } from "@/types/course";
import { validateEnrollment } from "@/utils/schedule";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. 로그인 사용자 확인
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "로그인이 필요합니다." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { courseIds } = body as { courseIds: number[] };

    if (!courseIds || !Array.isArray(courseIds) || courseIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "신청할 교과목을 선택해 주세요." },
        { status: 400 }
      );
    }

    // 2. 사용자의 장바구니에 실제로 존재하는 교과목인지 검증 및 DB 데이터 로드
    const { data: cartData, error: cartError } = await supabase
      .from("cart_items")
      .select("course_id, course:inu_courses(*)")
      .eq("user_id", user.id)
      .in("course_id", courseIds);

    if (cartError || !cartData || cartData.length === 0) {
      return NextResponse.json(
        { success: false, message: "선택한 교과목 정보를 조회할 수 없습니다." },
        { status: 400 }
      );
    }

    const selectedCourses = cartData
      .map((item) => item.course as unknown as Course)
      .filter(Boolean);

    // 3. 서버 측 학점, 시간표 중복, 중복 교과목 철저 검증
    const validation = validateEnrollment(selectedCourses);

    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          message: validation.errorMessage,
        },
        { status: 400 }
      );
    }

    // 4. 모의 주문/신청 세션 ID 생성
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    return NextResponse.json({
      success: true,
      orderId,
      totalCredits: validation.totalCredits,
      totalPrice: validation.totalPrice,
      courseCount: selectedCourses.length,
      unassignedCount: validation.conflictResult.unassignedCourses.length,
      message: "수강신청 유효성 검증을 통과했습니다. 주문 생성 단계로 이동합니다.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "서버 검증 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
