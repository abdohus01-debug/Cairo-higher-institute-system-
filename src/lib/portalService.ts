import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  Announcement,
  AnnouncementCategory,
  AnnouncementDepartment,
  BLUEPRINT_LIMITS,
  computeLetterGrade,
  Course,
  CourseStatus,
  Department,
  DirectoryEntry,
  Enrollment,
  EnrollmentStatus,
  sanitizeCourseCode,
  sanitizeIdSegment,
  UserProfile,
  UserRole,
} from '../types/portal';

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface CreateProfileInput {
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
}

export async function createUserProfile(input: CreateProfileInput): Promise<UserProfile> {
  const path = `users/${input.uid}`;
  const fullName = clampStr(input.fullName, BLUEPRINT_LIMITS.MAX_NAME_LEN);
  const fullNameAr = clampStr(input.fullNameAr || input.fullName, BLUEPRINT_LIMITS.MAX_NAME_LEN);
  const email = clampStr(input.email, BLUEPRINT_LIMITS.MAX_EMAIL_LEN);
  const phone = clampStr(input.phone, BLUEPRINT_LIMITS.MAX_PHONE_LEN);
  const nationalId = clampStr(input.nationalId, BLUEPRINT_LIMITS.MAX_NATIONAL_ID_LEN);
  const academicId = sanitizeIdSegment(input.academicId);
  const academicYear = input.role === 'student' ? Math.min(4, Math.max(1, Math.trunc(input.academicYear))) : 0;

  const userPayload = {
    uid: input.uid,
    fullName,
    fullNameAr,
    email,
    phone,
    nationalId,
    academicId,
    role: input.role,
    department: input.department,
    academicYear,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const directoryPayload = {
    uid: input.uid,
    fullName,
    fullNameAr,
    academicId,
    role: input.role,
    department: input.department,
    academicYear,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', input.uid), userPayload);
    batch.set(doc(db, 'directory', input.uid), directoryPayload);
    await batch.commit();
    return {
      ...userPayload,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface UpdateProfileInput {
  fullName: string;
  fullNameAr: string;
  phone: string;
  nationalId: string;
  department: Department;
  academicYear: number;
  role: UserRole;
}

export async function updateOwnUserProfile(uid: string, input: UpdateProfileInput): Promise<void> {
  const path = `users/${uid}`;
  const fullName = clampStr(input.fullName, BLUEPRINT_LIMITS.MAX_NAME_LEN);
  const fullNameAr = clampStr(input.fullNameAr || input.fullName, BLUEPRINT_LIMITS.MAX_NAME_LEN);
  const phone = clampStr(input.phone, BLUEPRINT_LIMITS.MAX_PHONE_LEN);
  const nationalId = clampStr(input.nationalId, BLUEPRINT_LIMITS.MAX_NATIONAL_ID_LEN);
  const academicYear = input.role === 'student' ? Math.min(4, Math.max(1, Math.trunc(input.academicYear))) : 0;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      fullName,
      fullNameAr,
      phone,
      nationalId,
      department: input.department,
      academicYear,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'directory', uid), {
      fullName,
      fullNameAr,
      department: input.department,
      academicYear,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateMemberRole(
  uid: string,
  role: UserRole,
  department: Department,
  academicYear: number
): Promise<void> {
  const path = `users/${uid}`;
  const cleanYear = role === 'student' ? Math.min(4, Math.max(1, Math.trunc(academicYear || 1))) : 0;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      role,
      department,
      academicYear: cleanYear,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'directory', uid), {
      role,
      department,
      academicYear: cleanYear,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listDirectoryEntries(): Promise<DirectoryEntry[]> {
  const path = 'directory';
  try {
    const q = query(collection(db, 'directory'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as DirectoryEntry);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listCourses(): Promise<Course[]> {
  const path = 'courses';
  try {
    const q = query(collection(db, 'courses'), orderBy('code', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Course);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface SaveCourseInput {
  id?: string;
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
}

export async function createCourse(input: SaveCourseInput): Promise<Course> {
  const code = sanitizeCourseCode(input.code);
  const id = input.id
    ? sanitizeIdSegment(input.id)
    : `chi-${code.toLowerCase()}-${Date.now().toString(36)}`;
  const path = `courses/${id}`;

  const payload = {
    id,
    code,
    title: clampStr(input.title, BLUEPRINT_LIMITS.MAX_TITLE_LEN),
    titleAr: clampStr(input.titleAr || input.title, BLUEPRINT_LIMITS.MAX_TITLE_LEN),
    department: input.department,
    credits: Math.min(6, Math.max(1, Math.trunc(input.credits))),
    semester: clampStr(input.semester, BLUEPRINT_LIMITS.MAX_SEMESTER_LEN),
    schedule: clampStr(input.schedule, BLUEPRINT_LIMITS.MAX_SCHEDULE_LEN),
    room: clampStr(input.room, BLUEPRINT_LIMITS.MAX_ROOM_LEN),
    instructorId: input.instructorId,
    instructorName: clampStr(input.instructorName, BLUEPRINT_LIMITS.MAX_NAME_LEN),
    instructorNameAr: clampStr(input.instructorNameAr || input.instructorName, BLUEPRINT_LIMITS.MAX_NAME_LEN),
    capacity: Math.min(500, Math.max(1, Math.trunc(input.capacity))),
    status: input.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'courses', id), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCourse(
  courseId: string,
  updates: Partial<Omit<SaveCourseInput, 'id'>>,
  isAdminUser: boolean
): Promise<void> {
  const path = `courses/${courseId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.title !== undefined) payload.title = clampStr(updates.title, BLUEPRINT_LIMITS.MAX_TITLE_LEN);
  if (updates.titleAr !== undefined) payload.titleAr = clampStr(updates.titleAr || updates.title || '', BLUEPRINT_LIMITS.MAX_TITLE_LEN);
  if (updates.schedule !== undefined) payload.schedule = clampStr(updates.schedule, BLUEPRINT_LIMITS.MAX_SCHEDULE_LEN);
  if (updates.room !== undefined) payload.room = clampStr(updates.room, BLUEPRINT_LIMITS.MAX_ROOM_LEN);
  if (updates.capacity !== undefined) payload.capacity = Math.min(500, Math.max(1, Math.trunc(updates.capacity)));
  if (updates.status !== undefined) payload.status = updates.status;

  if (isAdminUser) {
    if (updates.code !== undefined) payload.code = sanitizeCourseCode(updates.code);
    if (updates.department !== undefined) payload.department = updates.department;
    if (updates.credits !== undefined) payload.credits = Math.min(6, Math.max(1, Math.trunc(updates.credits)));
    if (updates.semester !== undefined) payload.semester = clampStr(updates.semester, BLUEPRINT_LIMITS.MAX_SEMESTER_LEN);
    if (updates.instructorId !== undefined) payload.instructorId = updates.instructorId;
    if (updates.instructorName !== undefined) payload.instructorName = clampStr(updates.instructorName, BLUEPRINT_LIMITS.MAX_NAME_LEN);
    if (updates.instructorNameAr !== undefined) payload.instructorNameAr = clampStr(updates.instructorNameAr, BLUEPRINT_LIMITS.MAX_NAME_LEN);
  }

  try {
    await updateDoc(doc(db, 'courses', courseId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCourse(courseId: string): Promise<void> {
  const path = `courses/${courseId}`;
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listStudentEnrollments(studentId: string): Promise<Enrollment[]> {
  const path = 'enrollments';
  try {
    const q = query(
      collection(db, 'enrollments'),
      where('studentId', '==', studentId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Enrollment);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listInstructorEnrollments(instructorId: string): Promise<Enrollment[]> {
  const path = 'enrollments';
  try {
    const q = query(
      collection(db, 'enrollments'),
      where('instructorId', '==', instructorId),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Enrollment);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllEnrollmentsAdmin(): Promise<Enrollment[]> {
  const path = 'enrollments';
  try {
    const q = query(collection(db, 'enrollments'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Enrollment);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function enrollInCourse(student: UserProfile, course: Course): Promise<Enrollment> {
  const id = `${student.uid}_${course.id}_${Date.now().toString(36)}`.slice(0, 128);
  const path = `enrollments/${id}`;

  const payload = {
    id,
    studentId: student.uid,
    studentName: clampStr(student.fullName, BLUEPRINT_LIMITS.MAX_NAME_LEN),
    studentNameAr: clampStr(student.fullNameAr || student.fullName, BLUEPRINT_LIMITS.MAX_NAME_LEN),
    studentAcademicId: sanitizeIdSegment(student.academicId),
    courseId: course.id,
    courseCode: clampStr(course.code, BLUEPRINT_LIMITS.MAX_COURSE_CODE_LEN),
    courseTitle: clampStr(course.title, BLUEPRINT_LIMITS.MAX_TITLE_LEN),
    courseTitleAr: clampStr(course.titleAr || course.title, BLUEPRINT_LIMITS.MAX_TITLE_LEN),
    instructorId: course.instructorId,
    department: course.department,
    credits: course.credits,
    semester: course.semester,
    status: 'enrolled' as EnrollmentStatus,
    midtermScore: 0,
    courseworkScore: 0,
    finalScore: 0,
    totalScore: 0,
    letterGrade: 'In Progress' as const,
    attendanceRate: 100,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'enrollments', id), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function dropEnrollment(enrollmentId: string): Promise<void> {
  const path = `enrollments/${enrollmentId}`;
  try {
    await updateDoc(doc(db, 'enrollments', enrollmentId), {
      status: 'dropped',
      letterGrade: 'W',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEnrollmentGrade(
  enrollmentId: string,
  midtermScore: number,
  courseworkScore: number,
  finalScore: number,
  attendanceRate: number,
  finalizeGrade: boolean
): Promise<{ totalScore: number; letterGrade: string; status: EnrollmentStatus }> {
  const path = `enrollments/${enrollmentId}`;
  const cleanMid = Math.min(30, Math.max(0, Number(midtermScore) || 0));
  const cleanCw = Math.min(20, Math.max(0, Number(courseworkScore) || 0));
  const cleanFinal = Math.min(50, Math.max(0, Number(finalScore) || 0));
  const cleanAtt = Math.min(100, Math.max(0, Number(attendanceRate) || 0));
  const totalScore = Math.min(100, cleanMid + cleanCw + cleanFinal);
  const status: EnrollmentStatus = finalizeGrade ? 'completed' : 'enrolled';
  const letterGrade = finalizeGrade ? computeLetterGrade(totalScore) : 'In Progress';

  try {
    await updateDoc(doc(db, 'enrollments', enrollmentId), {
      midtermScore: cleanMid,
      courseworkScore: cleanCw,
      finalScore: cleanFinal,
      totalScore,
      letterGrade,
      attendanceRate: cleanAtt,
      status,
      updatedAt: serverTimestamp(),
    });
    return { totalScore, letterGrade, status };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listAnnouncements(): Promise<Announcement[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as Announcement);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreateAnnouncementInput {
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
}

export async function createAnnouncement(input: CreateAnnouncementInput): Promise<Announcement> {
  const id = `chi-notice-${Date.now().toString(36)}`;
  const path = `announcements/${id}`;

  const payload = {
    id,
    title: clampStr(input.title, BLUEPRINT_LIMITS.MAX_ANNOUNCEMENT_TITLE_LEN),
    titleAr: clampStr(input.titleAr || input.title, BLUEPRINT_LIMITS.MAX_ANNOUNCEMENT_TITLE_LEN),
    body: clampStr(input.body, BLUEPRINT_LIMITS.MAX_ANNOUNCEMENT_BODY_LEN),
    bodyAr: clampStr(input.bodyAr || input.body, BLUEPRINT_LIMITS.MAX_ANNOUNCEMENT_BODY_LEN),
    category: input.category,
    department: input.department,
    authorId: input.authorId,
    authorName: clampStr(input.authorName, BLUEPRINT_LIMITS.MAX_NAME_LEN),
    authorNameAr: clampStr(input.authorNameAr || input.authorName, BLUEPRINT_LIMITS.MAX_NAME_LEN),
    authorRole: input.authorRole,
    pinned: Boolean(input.pinned),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'announcements', id), payload);
    return { ...payload, createdAt: new Date(), updatedAt: new Date() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAnnouncement(announcementId: string): Promise<void> {
  const path = `announcements/${announcementId}`;
  try {
    await deleteDoc(doc(db, 'announcements', announcementId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function checkCatalogSeeded(): Promise<boolean> {
  const path = 'system/seed_v1';
  try {
    const snap = await getDoc(doc(db, 'system', 'seed_v1'));
    return snap.exists() && Boolean(snap.data()?.seeded);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function seedInitialCatalog(adminUser: UserProfile): Promise<void> {
  const path = 'system/seed_v1';
  try {
    const sentinelRef = doc(db, 'system', 'seed_v1');
    const existing = await getDoc(sentinelRef);
    if (existing.exists()) return;

    const batch = writeBatch(db);

    const sampleCourses: Array<Omit<Course, 'createdAt' | 'updatedAt'>> = [
      {
        id: 'chi-eng-101',
        code: 'ENG-101',
        title: 'Engineering Mechanics & Statics',
        titleAr: 'الميكانيكا الهندسية والاستاتيكا',
        department: 'engineering',
        credits: 3,
        semester: 'Fall 2026',
        schedule: 'Sun & Tue 09:00 - 10:30',
        room: 'Hall E-201',
        instructorId: adminUser.uid,
        instructorName: adminUser.fullName,
        instructorNameAr: adminUser.fullNameAr || adminUser.fullName,
        capacity: 120,
        status: 'open',
      },
      {
        id: 'chi-eng-204',
        code: 'ENG-204',
        title: 'Digital Logic & Embedded Circuits',
        titleAr: 'الدوائر المنطقية والأنظمة المدمجة',
        department: 'engineering',
        credits: 3,
        semester: 'Fall 2026',
        schedule: 'Mon & Wed 11:00 - 12:30',
        room: 'Lab E-104',
        instructorId: adminUser.uid,
        instructorName: adminUser.fullName,
        instructorNameAr: adminUser.fullNameAr || adminUser.fullName,
        capacity: 80,
        status: 'open',
      },
      {
        id: 'chi-cs-201',
        code: 'CS-201',
        title: 'Data Structures & Algorithms',
        titleAr: 'هياكل البيانات والخوارزميات',
        department: 'cs',
        credits: 3,
        semester: 'Fall 2026',
        schedule: 'Sun & Wed 10:30 - 12:00',
        room: 'Lab CS-302',
        instructorId: adminUser.uid,
        instructorName: adminUser.fullName,
        instructorNameAr: adminUser.fullNameAr || adminUser.fullName,
        capacity: 90,
        status: 'open',
      },
      {
        id: 'chi-cs-305',
        code: 'CS-305',
        title: 'Database Systems Architecture',
        titleAr: 'نظم قواعد البيانات',
        department: 'cs',
        credits: 3,
        semester: 'Fall 2026',
        schedule: 'Tue & Thu 12:30 - 14:00',
        room: 'Hall CS-108',
        instructorId: adminUser.uid,
        instructorName: adminUser.fullName,
        instructorNameAr: adminUser.fullNameAr || adminUser.fullName,
        capacity: 95,
        status: 'open',
      },
      {
        id: 'chi-mgt-102',
        code: 'MGT-102',
        title: 'Principles of Strategic Management',
        titleAr: 'مبادئ الإدارة الاستراتيجية',
        department: 'management',
        credits: 3,
        semester: 'Fall 2026',
        schedule: 'Mon & Thu 09:30 - 11:00',
        room: 'Hall M-110',
        instructorId: adminUser.uid,
        instructorName: adminUser.fullName,
        instructorNameAr: adminUser.fullNameAr || adminUser.fullName,
        capacity: 110,
        status: 'open',
      },
      {
        id: 'chi-mgt-310',
        code: 'MGT-310',
        title: 'Management Information Systems',
        titleAr: 'نظم المعلومات الإدارية',
        department: 'management',
        credits: 3,
        semester: 'Fall 2026',
        schedule: 'Sun & Tue 13:00 - 14:30',
        room: 'Hall M-205',
        instructorId: adminUser.uid,
        instructorName: adminUser.fullName,
        instructorNameAr: adminUser.fullNameAr || adminUser.fullName,
        capacity: 100,
        status: 'open',
      },
    ];

    for (const c of sampleCourses) {
      batch.set(doc(db, 'courses', c.id), {
        ...c,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const sampleNotices: Array<Omit<Announcement, 'createdAt' | 'updatedAt'>> = [
      {
        id: 'chi-notice-fall-reg',
        title: 'Fall Semester Course Registration Open',
        titleAr: 'فتح باب تسجيل المقررات للفصل الدراسي الأول',
        body: 'Students across Engineering, Computer Science, and Management departments may now register for Fall 2026 courses via the CHI Student Portal.',
        bodyAr: 'يمكن لطلاب أقسام الهندسة وعلوم الحاسب والإدارة الآن تسجيل مقررات الفصل الدراسي الأول عبر بوابة طلاب معهد القاهرة العالي.',
        category: 'registration',
        department: 'all',
        authorId: adminUser.uid,
        authorName: adminUser.fullName,
        authorNameAr: adminUser.fullNameAr || adminUser.fullName,
        authorRole: 'admin',
        pinned: true,
      },
      {
        id: 'chi-notice-midterm-cal',
        title: 'Midterm Examination Guidelines Announced',
        titleAr: 'إعلان ضوابط امتحانات منتصف الفصل الدراسي',
        body: 'Midterm assessments will run during Week 7 across Halls E-201, CS-108, and M-110. Students must present their CHI academic ID.',
        bodyAr: 'تعقد امتحانات منتصف الفصل خلال الأسبوع السابع بالمدرجات والقاعات المحددة، ويلزم إحضار البطاقة الجامعية للمعهد.',
        category: 'exam',
        department: 'all',
        authorId: adminUser.uid,
        authorName: adminUser.fullName,
        authorNameAr: adminUser.fullNameAr || adminUser.fullName,
        authorRole: 'admin',
        pinned: false,
      },
      {
        id: 'chi-notice-cs-labs',
        title: 'Computer Science Applied Labs Orientation',
        titleAr: 'الجدول الإرشادي لمعامل قسم علوم الحاسب',
        body: 'Practical lab sessions for CS-201 and CS-305 begin in the second week of classes in Building C.',
        bodyAr: 'تبدأ الجلسات العملية لمعامل مقرري هياكل البيانات وقواعد البيانات اعتباراً من الأسبوع الثاني للدراسة بمبنى علوم الحاسب.',
        category: 'academic',
        department: 'cs',
        authorId: adminUser.uid,
        authorName: adminUser.fullName,
        authorNameAr: adminUser.fullNameAr || adminUser.fullName,
        authorRole: 'admin',
        pinned: false,
      },
    ];

    for (const n of sampleNotices) {
      batch.set(doc(db, 'announcements', n.id), {
        ...n,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(sentinelRef, {
      seeded: true,
      seededBy: adminUser.uid,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
