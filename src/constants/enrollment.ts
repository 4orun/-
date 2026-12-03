/**
 * 수강신청 관련 설정 상수
 */
export const ENROLLMENT_CONFIG = {
  // 최대 신청 가능 학점 (기본값: 18학점)
  MAX_CREDITS: 18,
  
  // 최소 신청 가능 학점 (선택 시)
  MIN_CREDITS: 1,

  // 공식 대학교 연동 여부 안내 문구
  DISCLAIMER_MESSAGE:
    "본 서비스는 모의 수강신청 및 장바구니 플래너 체험 시스템이며, 대학 공식 종합정보시스템의 수강신청 결과와는 연동되지 않습니다.",
} as const;
