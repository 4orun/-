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
    const { courseIds, idempotencyKey } = body as {
      courseIds: number[];
      idempotencyKey?: string;
    };

    if (!courseIds || !Array.isArray(courseIds) || courseIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "주문할 교과목을 선택해 주세요." },
        { status: 400 }
      );
    }

    // 2. 사용자의 장바구니에 실제로 존재하는 교과목인지 확인
    const { data: cartData, error: cartError } = await supabase
      .from("cart_items")
      .select("course_id, course:inu_courses(*)")
      .eq("user_id", user.id)
      .in("course_id", courseIds);

    if (cartError || !cartData || cartData.length === 0) {
      return NextResponse.json(
        { success: false, message: "장바구니에서 해당 교과목 정보를 찾을 수 없습니다." },
        { status: 400 }
      );
    }

    const selectedCourses = cartData
      .map((item) => item.course as unknown as Course)
      .filter(Boolean);

    // 3. 서버 측 학점, 시간표 충돌, 중복 과목 엄격 검증
    const validation = validateEnrollment(selectedCourses);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          message: validation.errorMessage || "수강신청 조건을 만족하지 않습니다.",
        },
        { status: 400 }
      );
    }

    // 4. Supabase DB 트랜잭션 함수(RPC) 호출로 단일 트랜잭션 내 orders 및 order_items 생성 + 멱등성 보장
    const cleanCourseIds = selectedCourses.map((c) => Number(c.순번 || c.id));
    const effectiveIdempotencyKey = idempotencyKey || null;

    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "create_order_with_items",
      {
        p_user_id: user.id,
        p_course_ids: cleanCourseIds,
        p_idempotency_key: effectiveIdempotencyKey,
      }
    );

    if (rpcError) {
      console.error("주문 생성 RPC 오류:", rpcError);
      return NextResponse.json(
        {
          success: false,
          message: rpcError.message || "주문 생성 트랜잭션 처리에 실패했습니다.",
        },
        { status: 500 }
      );
    }

    const orderId = rpcResult.order_id;
    const totalAmount = rpcResult.total_amount;
    const isIdempotent = !!rpcResult.is_idempotent;

    return NextResponse.json({
      success: true,
      orderId,
      totalAmount,
      totalCredits: validation.totalCredits,
      isIdempotent,
      message: isIdempotent
        ? "이전에 생성된 동일 주문을 불러왔습니다."
        : "주문이 성공적으로 생성되었습니다.",
    });
  } catch (error: any) {
    console.error("주문 생성 에러:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "주문 생성 중 서버 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
