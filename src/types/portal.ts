export type Language = 'en' | 'ar';

export type UserRole = 'student' | 'instructor' | 'admin';

export type Department = 'engineering' | 'cs' | 'management';

export type CourseStatus = 'open' | 'closed';

export type EnrollmentStatus = 'enrolled' | 'completed' | 'dropped';

export type LetterGrade =
  | 'In Progress'
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'D'
  | 'F'
  | 'W';

export type AnnouncementCategory = 'academic' | 'exam' | 'registration' | 'general';

export type AnnouncementDepartment = 'all' | Department;

export interface UserProfile {
  uid: string;
  fullName: string;
  fullNameAr: string;
  email: string;
  phone: string;
  nationalId: string;
  academicId: string;
  role: UserRole;
  department: Department;
  academicYear: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DirectoryEntry {
  uid: string;
  fullName: string;
  fullNameAr: string;
  academicId: string;
  role: UserRole;
  department: Department;
  academicYear: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  titleAr: string;
  department: Department;
  credits: number;
  semester: string;
  schedule: string;
  room: string;
  instructorId: string;
  instructorName: string;
  instructorNameAr: string;
  capacity: number;
  status: CourseStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Enrollment {
  id: string;
  studentId: string;
  studentName: string;
  studentNameAr: string;
  studentAcademicId: string;
  courseId: string;
  courseCode: string;
  courseTitle: string;
  courseTitleAr: string;
  instructorId: string;
  department: Department;
  credits: number;
  semester: string;
  status: EnrollmentStatus;
  midtermScore: number;
  courseworkScore: number;
  finalScore: number;
  totalScore: number;
  letterGrade: LetterGrade;
  attendanceRate: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Announcement {
  id: string;
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
  category: AnnouncementCategory;
  department: AnnouncementDepartment;
  authorId: string;
  authorName: string;
  authorNameAr: string;
  authorRole: 'admin' | 'instructor';
  pinned: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const BLUEPRINT_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  CODE_REGEX: /^[A-Z0-9-]+$/,
  MAX_ID_LEN: 128,
  MAX_ACADEMIC_ID_LEN: 32,
  MAX_NAME_LEN: 120,
  MAX_EMAIL_LEN: 160,
  MAX_PHONE_LEN: 30,
  MAX_NATIONAL_ID_LEN: 30,
  MAX_COURSE_CODE_LEN: 20,
  MAX_TITLE_LEN: 140,
  MAX_ANNOUNCEMENT_TITLE_LEN: 160,
  MAX_ANNOUNCEMENT_BODY_LEN: 2000,
  MAX_SEMESTER_LEN: 40,
  MAX_SCHEDULE_LEN: 80,
  MAX_ROOM_LEN: 40,
} as const;

export function sanitizeIdSegment(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-');
  return cleaned.slice(0, BLUEPRINT_LIMITS.MAX_ACADEMIC_ID_LEN) || 'CHI-USER';
}

export function sanitizeCourseCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-')
    .slice(0, BLUEPRINT_LIMITS.MAX_COURSE_CODE_LEN);
}

export function computeLetterGrade(totalScore: number): LetterGrade {
  if (totalScore >= 95) return 'A+';
  if (totalScore >= 90) return 'A';
  if (totalScore >= 85) return 'A-';
  if (totalScore >= 80) return 'B+';
  if (totalScore >= 75) return 'B';
  if (totalScore >= 70) return 'B-';
  if (totalScore >= 65) return 'C+';
  if (totalScore >= 60) return 'C';
  if (totalScore >= 50) return 'D';
  return 'F';
}

export function gradeToGpaPoints(grade: LetterGrade): number | null {
  const map: Record<string, number> = {
    'A+': 4.0,
    'A': 4.0,
    'A-': 3.7,
    'B+': 3.3,
    'B': 3.0,
    'B-': 2.7,
    'C+': 2.3,
    'C': 2.0,
    'D': 1.0,
    'F': 0.0,
  };
  return grade in map ? map[grade] : null;
}

export function calculateCumulativeGpa(enrollments: Enrollment[]): string {
  let points = 0;
  let credits = 0;
  for (const item of enrollments) {
    const gpa = gradeToGpaPoints(item.letterGrade);
    if (gpa !== null && item.status === 'completed') {
      points += gpa * item.credits;
      credits += item.credits;
    }
  }
  return credits === 0 ? '0.00' : (points / credits).toFixed(2);
}
