import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * 공개 교과목 테이블(inu_courses) 조회용 공개 Supabase 클라이언트
 * SERVICE_ROLE_KEY를 일절 사용하지 않으며, anon / publishable key만 사용합니다.
 */
export function createPublicClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  return createSupabaseClient(supabaseUrl, supabaseKey);
}
