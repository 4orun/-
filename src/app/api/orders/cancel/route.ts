import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. 세션 사용자 확인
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
    const { orderId } = body as { orderId: string };

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "취소할 주문 ID가 필요합니다." },
        { status: 400 }
      );
    }

    // 2. PostgreSQL 트랜잭션 함수 cancel_order 호출 (서버 검증 + 상태 변경)
    const { data, error } = await supabase.rpc("cancel_order", {
      p_order_id: orderId,
      p_user_id: user.id,
    });

    if (error) {
      return NextResponse.json(
        { success: false, message: error.message || "주문 취소 처리에 실패했습니다." },
        { status: 500 }
      );
    }

    if (!data.success) {
      return NextResponse.json(
        { success: false, message: data.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId: data.order_id,
      status: data.status,
      message: data.message || "주문이 정상적으로 취소되었습니다.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || "서버 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
