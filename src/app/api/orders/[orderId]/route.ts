import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { orderId } = await context.params;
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

    if (!orderId || !UUID_REGEX.test(orderId)) {
      return NextResponse.json(
        { success: false, message: "유효하지 않은 주문번호입니다." },
        { status: 400 }
      );
    }

    // 2. 본인 소유 주문만 조회 (RLS + user_id 명시적 검증)
    const { data: order, error: fetchError } = await supabase
      .from("orders")
      .select(
        `
        id,
        user_id,
        total_amount,
        status,
        idempotency_key,
        created_at,
        updated_at,
        order_items (
          id,
          order_id,
          course_id,
          course_name,
          credits,
          price,
          created_at
        ),
        payments (
          id,
          order_id,
          user_id,
          amount,
          payment_method,
          status,
          payment_key,
          paid_at,
          created_at
        )
      `
      )
      .eq("id", orderId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json(
        {
          success: false,
          message: fetchError.message || "주문 상세 정보를 조회하지 못했습니다.",
        },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "주문을 찾을 수 없거나 조회 권한이 없습니다.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "주문 조회 중 서버 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
