import { createPublicClient } from "@/lib/supabase/public";
import { Course } from "@/types/course";

/**
 * 특정 이수구분의 강좌 중 랜덤으로 count(8개)개를 가져오는 함수
 */
export async function getRandomCoursesByCategory(
  category: string,
  count: number = 8
): Promise<Course[]> {
  try {
    const supabase = createPublicClient();

    // 1. 해당 이수구분의 전체 개수 파악
    const { count: totalCount, error: countError } = await supabase
      .from("inu_courses")
      .select("*", { count: "exact", head: true })
      .eq("이수구분", category);

    if (countError || !totalCount || totalCount === 0) {
      return [];
    }

    // 2. 랜덤 오프셋 계산 (최대 totalCount - count 범위 내)
    const maxOffset = Math.max(0, totalCount - count);
    const randomOffset = Math.floor(Math.random() * (maxOffset + 1));

    // 3. 데이터 조회
    const { data, error } = await supabase
      .from("inu_courses")
      .select("*")
      .eq("이수구분", category)
      .range(randomOffset, randomOffset + count - 1);

    if (error || !data) {
      return [];
    }

    return data.sort(() => Math.random() - 0.5) as Course[];
  } catch {
    return [];
  }
}

export interface PaginatedCoursesResult {
  courses: Course[];
  totalCount: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

/**
 * 이수구분, 이수영역, 검색 유형(교과목명/교수명), 검색 키워드 기준으로 교과목을 페이지네이션하여 조회하는 함수
 * 한 페이지에 4개씩 6줄 = 24개
 */
export async function getCoursesList({
  division,
  area,
  searchType = "courseName", // 'courseName' | 'professor'
  keyword = "",
  page = 1,
  pageSize = 24,
}: {
  division?: string;
  area?: string;
  searchType?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedCoursesResult> {
  try {
    const supabase = createPublicClient();

    let query = supabase
      .from("inu_courses")
      .select("*", { count: "exact" });

    // 이수구분 필터
    if (division) {
      query = query.eq("이수구분", division);
    }

    // 이수영역 필터
    if (area) {
      query = query.eq("이수영역", area);
    }

    // 키워드 부분 일치(ilike) 검색
    const trimmedKeyword = keyword.trim();
    if (trimmedKeyword) {
      if (searchType === "professor") {
        query = query.ilike("담당교수", `%${trimmedKeyword}%`);
      } else {
        // 기본값: 교과목명 검색
        query = query.ilike("교과목명", `%${trimmedKeyword}%`);
      }
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await query
      .order("순번", { ascending: true })
      .range(from, to);

    if (error || !data) {
      return {
        courses: [],
        totalCount: 0,
        totalPages: 0,
        page,
        pageSize,
      };
    }

    const totalCount = count || 0;
    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      courses: data as Course[],
      totalCount,
      totalPages,
      page,
      pageSize,
    };
  } catch {
    return {
      courses: [],
      totalCount: 0,
      totalPages: 0,
      page,
      pageSize,
    };
  }
}
