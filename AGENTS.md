<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Supabase Database Rules (Table Creation & Access)

테이블을 생성하거나 관련 SQL/마이그레이션을 작성할 때 반드시 다음 사항을 준수합니다:

1. **명시적 권한 부여 (GRANT)**
   - `anon` 및 `authenticated` 역할(Role)이 PostgREST API를 통해 접근할 수 있도록 명시적인 GRANT 문을 포함해야 합니다.
   ```sql
   GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE <table_name> TO anon, authenticated;
   -- 시퀀스가 있는 경우 시퀀스 권한도 필요시 부여
   -- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
   ```

2. **RLS(Row Level Security) 활성화 및 정책(Policy) 설정**
   - RLS를 활성화하고, 인증된 사용자(`authenticated`)만 읽고 쓸 수 있도록 정책을 반드시 작성합니다.
   ```sql
   ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;

   -- 인증된 사용자에게 읽기/쓰기 권한을 부여하는 기본 정책 예시
   CREATE POLICY "Allow authenticated users to read and write"
   ON <table_name>
   FOR ALL
   TO authenticated
   USING (true)
   WITH CHECK (true);
   ```
