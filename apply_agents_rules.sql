-- ==============================================================================
-- AGENTS.md 및 Supabase 보안 규칙 준수 마이그레이션 SQL
-- ==============================================================================

-- 1. inu_courses (공개 강좌 테이블) GRANT 권한 및 RLS 정책
-- 누구나(anon, authenticated) 교과목을 조회(SELECT)할 수 있도록 설정
GRANT SELECT ON TABLE public.inu_courses TO anon, authenticated;
ALTER TABLE public.inu_courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read access to inu_courses" ON public.inu_courses;
CREATE POLICY "Allow public read access to inu_courses"
ON public.inu_courses
FOR SELECT
TO anon, authenticated
USING (true);


-- 2. cart_items (장바구니 테이블) 명시적 GRANT 권한 부여
-- anon 및 authenticated 역할이 PostgREST API를 통해 접근할 수 있도록 부여 (AGENTS.md 규칙)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO anon, authenticated;

-- RLS 활성화
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- 2-1. 기존 정책 모두 정리 (중복 및 구버전 방지)
DROP POLICY IF EXISTS "Users can view own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Users can insert own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Users can update own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Users can delete own cart items" ON public.cart_items;
DROP POLICY IF EXISTS "Allow authenticated users to read and write" ON public.cart_items;

-- 2-2. SELECT 정책: 인증된 사용자만 자신의 장바구니 조회 (auth.uid() = user_id)
-- 타인의 장바구니 데이터는 전혀 조회할 수 없음
CREATE POLICY "Users can view own cart items"
ON public.cart_items
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2-3. INSERT 정책: 인증된 사용자만 본인의 user_id로 항목 추가 (auth.uid() = user_id)
-- 타인의 user_id로 삽입 시도 차단
CREATE POLICY "Users can insert own cart items"
ON public.cart_items
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 2-4. UPDATE 정책: 인증된 사용자만 본인의 장바구니 수정 (auth.uid() = user_id)
CREATE POLICY "Users can update own cart items"
ON public.cart_items
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 2-5. DELETE 정책: 인증된 사용자만 본인의 장바구니 항목 삭제 (auth.uid() = user_id)
CREATE POLICY "Users can delete own cart items"
ON public.cart_items
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
