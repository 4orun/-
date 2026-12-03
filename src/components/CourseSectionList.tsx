"use client";

import { useState } from "react";
import { Course } from "@/types/course";
import CourseCard from "@/components/CourseCard";
import CourseDetailModal from "@/components/CourseDetailModal";

interface CourseSectionListProps {
  courses: Course[];
  subtitle?: string;
}

export default function CourseSectionList({
  courses,
}: CourseSectionListProps) {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const handleDetailClick = (course: Course) => {
    setSelectedCourse(course);
  };

  const handleCloseModal = () => {
    setSelectedCourse(null);
  };

  const handleAddToCart = (course: Course) => {
    alert(`[${course.교과목명}] 장바구니에 담겼습니다.`);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {courses.map((course, idx) => (
          <CourseCard
            key={course.id || `${course.학수번호}-${idx}`}
            course={course}
            onDetailClick={handleDetailClick}
          />
        ))}
      </div>

      {/* '자세히' 버튼 클릭 시 나타나는 상세 모달 */}
      <CourseDetailModal course={selectedCourse} onClose={handleCloseModal} />
    </>
  );
}
