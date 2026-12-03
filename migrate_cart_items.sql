-- cart_items 컬럼명 안전한 마이그레이션 (added_at -> created_at)
DO $$
BEGIN
  -- 1. added_at 컬럼이 있고 created_at 컬럼이 없으면 이름 변경 (데이터 보존)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'cart_items' 
      AND column_name = 'added_at'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'cart_items' 
      AND column_name = 'created_at'
  ) THEN
    ALTER TABLE public.cart_items RENAME COLUMN added_at TO created_at;
  END IF;

  -- 2. 만약 created_at 컬럼이 아예 없다면 새로 추가
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'cart_items' 
      AND column_name = 'created_at'
  ) THEN
    ALTER TABLE public.cart_items ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT now();
  END IF;
END $$;

-- 3. UNIQUE 제약조건 확인 및 설정 (중복 방지: user_id, course_id)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'uq_cart_user_course'
  ) THEN
    ALTER TABLE public.cart_items ADD CONSTRAINT uq_cart_user_course UNIQUE (user_id, course_id);
  END IF;
END $$;

-- 4. AGENTS.md 규칙: 권한 부여 및 RLS 정책 재정비
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO anon, authenticated;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own cart items" ON public.cart_items;
CREATE POLICY "Users can view own cart items"
ON public.cart_items FOR SELECT TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own cart items" ON public.cart_items;
CREATE POLICY "Users can insert own cart items"
ON public.cart_items FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own cart items" ON public.cart_items;
CREATE POLICY "Users can delete own cart items"
ON public.cart_items FOR DELETE TO authenticated
USING (auth.uid() = user_id);
