export interface SubMenuCourseCategory {
  id: string;
  name: string;
}

export interface CourseCategory {
  id: string;
  name: string;
  subCategories: SubMenuCourseCategory[];
}

/**
 * courses (inu_courses) 테이블의 '이수구분'과 '이수영역' 유일값 기반 메뉴 데이터
 * 데이터베이스 쿼리를 매번 실행하지 않도록 정적 상수로 보관 및 운영합니다.
 */
export const COURSE_MENU_DATA: CourseCategory[] = [
  {
    id: "basic",
    name: "기초교양",
    subCategories: [
      { id: "basic-foundation", name: "학문의기초" }
    ]
  },
  {
    id: "core",
    name: "핵심교양",
    subCategories: [
      { id: "core-seminar", name: "(핵심)INU세미나" },
      { id: "core-humanities", name: "(핵심)인문" },
      { id: "core-social", name: "(핵심)사회" },
      { id: "core-science", name: "(핵심)과학기술" },
      { id: "core-arts", name: "(핵심)예술체육" },
      { id: "core-language", name: "(핵심)외국어" }
    ]
  },
  {
    id: "advanced",
    name: "심화교양",
    subCategories: [
      { id: "adv-humanities", name: "인문" },
      { id: "adv-social", name: "사회" },
      { id: "adv-science", name: "과학기술" },
      { id: "adv-arts", name: "예술체육" },
      { id: "adv-language", name: "외국어" }
    ]
  }
];
