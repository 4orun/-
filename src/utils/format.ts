/**
 * 수강가격 또는 학점 문자열/숫자를 안전하게 정수로 파싱하는 유틸리티
 * 쉼표(,), 원화 기호(₩, 원), 공백 등이 포함되어 있어도 계산 오류 없이 숫자로 변환합니다.
 */
export function parseSafeNumber(val: any): number {
  if (val === null || val === undefined || val === "") return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;

  // 문자열인 경우 숫자와 마이너스 부호 제외하고 모두 제거
  const cleaned = String(val).replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * 금액을 '₩150,000' 형식으로 포맷팅
 */
export function formatCurrencyKRW(amount: number): string {
  return `₩${Math.round(amount).toLocaleString()}`;
}
