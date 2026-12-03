import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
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

    // 2. 본인 주문 목록 + 주문 항목 + 결제 정보 조회 (최신순 정렬, RLS + user_id 이중 필터)
    const { data: orders, error: fetchError } = await supabase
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
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (fetchError) {
      return NextResponse.json(
        {
          success: false,
          message: fetchError.message || "주문내역을 조회하는 중 오류가 발생했습니다.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orders: orders || [],
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "주문내역 조회 중 서버 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
