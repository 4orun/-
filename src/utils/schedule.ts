import { Course } from "@/types/course";
import { ENROLLMENT_CONFIG } from "@/constants/enrollment";
import { parseSafeNumber } from "@/utils/format";

// 시간표 파싱 슬롯
export interface ScheduleSlot {
  day: string; // "월", "화", "수", "목", "금", "토"
  period: string; // "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D" 등
  rawSlot: string; // 예: "수(2)"
}

export interface ConflictResult {
  hasConflict: boolean;
  conflictMessage: string | null;
  conflictingCourses: [Course, Course][];
  unassignedCourses: Course[];
}

export function parseScheduleSlots(scheduleStr: string | null | undefined): ScheduleSlot[] {
  if (!scheduleStr || typeof scheduleStr !== "string") return [];
  const trimmed = scheduleStr.trim();
  if (!trimmed || trimmed === "시간 미정" || trimmed === "-") return [];

  const timeContent = trimmed.includes(":") ? trimmed.split(":")[1]?.replace(/\]$/, "").trim() : trimmed;
  if (!timeContent) return [];

  const slots: ScheduleSlot[] = [];
  const daySegmentRegex = /([월화수목금토일])(\([0-9A-Za-z]+\))+/g;
  let dayMatch: RegExpExecArray | null;

  while ((dayMatch = daySegmentRegex.exec(timeContent)) !== null) {
    const day = dayMatch[1];
    const periodsBlock = dayMatch[0].slice(1);
    const periodRegex = /\(([0-9A-Za-z]+)\)/g;
    let pMatch: RegExpExecArray | null;
    while ((pMatch = periodRegex.exec(periodsBlock)) !== null) {
      slots.push({
        day,
        period: pMatch[1],
        rawSlot: `${day}(${pMatch[1]})`,
      });
    }
  }

  return slots;
}

export function checkScheduleConflicts(courses: Course[]): ConflictResult {
  const unassignedCourses: Course[] = [];
  const courseSlotsMap = new Map<Course, ScheduleSlot[]>();

  for (const course of courses) {
    const rawSchedule = course["시간표(교시)"];
    const slots = parseScheduleSlots(rawSchedule);
    if (slots.length === 0) {
      unassignedCourses.push(course);
    } else {
      courseSlotsMap.set(course, slots);
    }
  }

  const conflictingCourses: [Course, Course][] = [];
  const activeCourses = Array.from(courseSlotsMap.keys());
  let conflictMessage: string | null = null;

  for (let i = 0; i < activeCourses.length; i++) {
    const c1 = activeCourses[i];
    const slots1 = courseSlotsMap.get(c1)!;

    for (let j = i + 1; j < activeCourses.length; j++) {
      const c2 = activeCourses[j];
      const slots2 = courseSlotsMap.get(c2)!;

      const overlapSlot = slots1.find((s1) =>
        slots2.some((s2) => s1.day === s2.day && s1.period === s2.period)
      );

      if (overlapSlot) {
        conflictingCourses.push([c1, c2]);
        if (!conflictMessage) {
          conflictMessage = `'${c1.교과목명}'과(와) '${c2.교과목명}'의 시간표(${overlapSlot.rawSlot})가 중복됩니다.`;
        }
      }
    }
  }

  return {
    hasConflict: conflictingCourses.length > 0,
    conflictMessage,
    conflictingCourses,
    unassignedCourses,
  };
}

export function validateEnrollment(courses: Course[]) {
  if (courses.length === 0) {
    return {
      isValid: false,
      errorMessage: "선택된 교과목이 없습니다.",
      totalCredits: 0,
      totalPrice: 0,
      conflictResult: {
        hasConflict: false,
        conflictMessage: null,
        conflictingCourses: [],
        unassignedCourses: [],
      },
    };
  }

  const seenIds = new Set<string | number>();
  for (const c of courses) {
    const id = c.순번 || c.id;
    if (seenIds.has(id)) {
      return {
        isValid: false,
        errorMessage: `중복 선택된 교과목이 있습니다: '${c.교과목명}'`,
        totalCredits: 0,
        totalPrice: 0,
        conflictResult: {
          hasConflict: false,
          conflictMessage: null,
          conflictingCourses: [],
          unassignedCourses: [],
        },
      };
    }
    seenIds.add(id);
  }

  let totalCredits = 0;
  let totalPrice = 0;

  for (const c of courses) {
    totalCredits += parseSafeNumber(c.학점);
    totalPrice += parseSafeNumber(c.수강가격);
  }

  if (totalCredits > ENROLLMENT_CONFIG.MAX_CREDITS) {
    return {
      isValid: false,
      errorMessage: `최대 신청 가능 학점(${ENROLLMENT_CONFIG.MAX_CREDITS}학점)을 초과했습니다. (현재 선택: ${totalCredits}학점)`,
      totalCredits,
      totalPrice,
      conflictResult: {
        hasConflict: false,
        conflictMessage: null,
        conflictingCourses: [],
        unassignedCourses: [],
      },
    };
  }

  const conflictResult = checkScheduleConflicts(courses);
  if (conflictResult.hasConflict) {
    return {
      isValid: false,
      errorMessage: conflictResult.conflictMessage || "선택한 과목 간 시간표가 중복됩니다.",
      totalCredits,
      totalPrice,
      conflictResult,
    };
  }

  return {
    isValid: true,
    errorMessage: null,
    totalCredits,
    totalPrice,
    conflictResult,
  };
}
