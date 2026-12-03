-- 1. view 생성 (courses -> inu_courses 매핑용 호환성 확보)
CREATE OR REPLACE VIEW public.courses AS SELECT * FROM public.inu_courses;
GRANT SELECT ON public.courses TO anon, authenticated;

-- 2. cart_items 테이블 생성
CREATE TABLE IF NOT EXISTS public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id BIGINT NOT NULL REFERENCES public.inu_courses("순번") ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_cart_user_course UNIQUE (user_id, course_id)
);

-- 3. AGENTS.md 규칙: 명시적 GRANT 권한 부여
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO anon, authenticated;

-- 4. AGENTS.md 규칙 및 요구사항: RLS 활성화 및 정책(Policy) 작성
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

-- 4-1. SELECT: 본인 데이터만 조회 가능
DROP POLICY IF EXISTS "Users can view own cart items" ON public.cart_items;
CREATE POLICY "Users can view own cart items"
ON public.cart_items
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 4-2. INSERT: 로그인한 사용자만 본인 user_id로 삽입 가능
DROP POLICY IF EXISTS "Users can insert own cart items" ON public.cart_items;
CREATE POLICY "Users can insert own cart items"
ON public.cart_items
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 4-3. DELETE: 본인 데이터만 삭제 가능
DROP POLICY IF EXISTS "Users can delete own cart items" ON public.cart_items;
CREATE POLICY "Users can delete own cart items"
ON public.cart_items
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
