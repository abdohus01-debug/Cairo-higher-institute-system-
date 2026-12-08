import type { AnnouncementCategory, Department, Language, UserRole } from '../types/portal';

export interface Translations {
  instituteNameEn: string;
  instituteNameAr: string;
  instituteName: string;
  shortName: string;
  appName: string;
  mainHeading: string;
  subtitle: string;
  dashboardGreeting: string;
  switchLang: string;
  loginTab: string;
  registerTab: string;
  signInWithGoogle: string;
  completeRegWithGoogle: string;
  saveRegistration: string;
  signingIn: string;
  signOut: string;
  emailLabel: string;
  fullNameEnLabel: string;
  fullNameArLabel: string;
  academicIdLabel: string;
  roleLabel: string;
  departmentLabel: string;
  academicYearLabel: string;
  phoneLabel: string;
  nationalIdLabel: string;
  studentRole: string;
  instructorRole: string;
  adminRole: string;
  facultyMember: string;
  yearPrefix: string;
  engineeringDept: string;
  csDept: string;
  managementDept: string;
  allDepts: string;
  loginLead: string;
  registerLead: string;
  completeProfileHeading: string;
  completeProfileSub: string;
  navDashboard: string;
  navCourses: string;
  navRegistration: string;
  navSchedule: string;
  navGrades: string;
  navRoster: string;
  navDirectory: string;
  navEnrollments: string;
  navAnnouncements: string;
  navProfile: string;
  workspaceViewLabel: string;
  studentPortalTitle: string;
  instructorPortalTitle: string;
  adminPortalTitle: string;
  kpiActiveCourses: string;
  kpiEnrolledCredits: string;
  kpiCumulativeGpa: string;
  kpiAvgAttendance: string;
  kpiAssignedCourses: string;
  kpiTotalStudents: string;
  kpiGradedRecords: string;
  kpiPendingGrades: string;
  kpiTotalMembers: string;
  kpiTotalCourses: string;
  kpiTotalEnrollments: string;
  kpiActiveNotices: string;
  enrollAction: string;
  dropAction: string;
  enrolledLabel: string;
  completedLabel: string;
  droppedLabel: string;
  openLabel: string;
  closedLabel: string;
  courseCode: string;
  courseTitle: string;
  instructor: string;
  credits: string;
  semester: string;
  schedule: string;
  room: string;
  capacity: string;
  status: string;
  actions: string;
  midterm: string;
  coursework: string;
  finalExam: string;
  totalScore: string;
  letterGrade: string;
  attendance: string;
  studentName: string;
  academicId: string;
  saveGrade: string;
  gradeSaved: string;
  addCourse: string;
  editCourse: string;
  deleteCourse: string;
  publishNotice: string;
  seedCatalog: string;
  seeding: string;
  searchPlaceholder: string;
  filterAll: string;
  noCoursesEmpty: string;
  noEnrollmentsEmpty: string;
  noAnnouncementsEmpty: string;
  noStudentsEmpty: string;
  saveProfile: string;
  profileUpdated: string;
  pinnedLabel: string;
  categoryAcademic: string;
  categoryExam: string;
  categoryRegistration: string;
  categoryGeneral: string;
  cancel: string;
  save: string;
  create: string;
  confirmDrop: string;
  loadingPortal: string;
  officialPortalFooter: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    instituteNameEn: 'Cairo Higher Institute',
    instituteNameAr: 'معهد القاهرة العالي للهندسة وعلوم الحاسب والإدارة',
    instituteName: 'Cairo Higher Institute',
    shortName: 'CHI',
    appName: 'CHI Student Portal',
    mainHeading: 'Welcome to Cairo Higher Institute',
    subtitle: 'Your Academic Journey Starts Here.',
    dashboardGreeting: 'Welcome to CHI Student Portal.',
    switchLang: 'العربية',
    loginTab: 'Sign In',
    registerTab: 'Register',
    signInWithGoogle: 'Sign In with Google',
    completeRegWithGoogle: 'Register & Sign In with Google',
    saveRegistration: 'Complete CHI Registration',
    signingIn: 'Authenticating...',
    signOut: 'Sign Out',
    emailLabel: 'Academic Email',
    fullNameEnLabel: 'Full Name (English)',
    fullNameArLabel: 'Full Name (Arabic)',
    academicIdLabel: 'Student / Faculty ID',
    roleLabel: 'Academic Role',
    departmentLabel: 'Department',
    academicYearLabel: 'Academic Level',
    phoneLabel: 'Phone Number',
    nationalIdLabel: 'National ID (Optional)',
    studentRole: 'Student',
    instructorRole: 'Instructor',
    adminRole: 'Administrator',
    facultyMember: 'Faculty / Staff',
    yearPrefix: 'Academic Year',
    engineeringDept: 'Engineering',
    csDept: 'Computer Science',
    managementDept: 'Management',
    allDepts: 'All Departments',
    loginLead: 'Access course registration, academic schedules, transcripts, and official institute notices.',
    registerLead: 'Create your Cairo Higher Institute academic profile to access your role portal.',
    completeProfileHeading: 'Complete Your Academic Profile',
    completeProfileSub: 'Your Google account is verified. Confirm your CHI department and ID to enter the portal.',
    navDashboard: 'Overview',
    navCourses: 'Courses',
    navRegistration: 'Course Registration',
    navSchedule: 'Class Schedule',
    navGrades: 'Grades & Transcript',
    navRoster: 'Grading & Roster',
    navDirectory: 'Member Directory',
    navEnrollments: 'All Enrollments',
    navAnnouncements: 'Announcements',
    navProfile: 'Academic Profile',
    workspaceViewLabel: 'Portal View',
    studentPortalTitle: 'Student Dashboard',
    instructorPortalTitle: 'Instructor Dashboard',
    adminPortalTitle: 'Admin Dashboard',
    kpiActiveCourses: 'Active Courses',
    kpiEnrolledCredits: 'Registered Credits',
    kpiCumulativeGpa: 'Cumulative GPA',
    kpiAvgAttendance: 'Avg. Attendance',
    kpiAssignedCourses: 'Assigned Courses',
    kpiTotalStudents: 'Enrolled Students',
    kpiGradedRecords: 'Graded Records',
    kpiPendingGrades: 'Pending Grades',
    kpiTotalMembers: 'Portal Members',
    kpiTotalCourses: 'Catalog Courses',
    kpiTotalEnrollments: 'Total Enrollments',
    kpiActiveNotices: 'Official Notices',
    enrollAction: 'Enroll',
    dropAction: 'Drop',
    enrolledLabel: 'Enrolled',
    completedLabel: 'Completed',
    droppedLabel: 'Dropped',
    openLabel: 'Open',
    closedLabel: 'Closed',
    courseCode: 'Code',
    courseTitle: 'Course Title',
    instructor: 'Instructor',
    credits: 'Credits',
    semester: 'Semester',
    schedule: 'Schedule',
    room: 'Hall / Lab',
    capacity: 'Capacity',
    status: 'Status',
    actions: 'Actions',
    midterm: 'Midterm (30)',
    coursework: 'Coursework (20)',
    finalExam: 'Final (50)',
    totalScore: 'Total (100)',
    letterGrade: 'Grade',
    attendance: 'Attendance %',
    studentName: 'Student Name',
    academicId: 'Academic ID',
    saveGrade: 'Save Grade',
    gradeSaved: 'Grade updated',
    addCourse: 'Add Course',
    editCourse: 'Edit Course',
    deleteCourse: 'Delete',
    publishNotice: 'Publish Announcement',
    seedCatalog: 'Initialize Sample CHI Catalog',
    seeding: 'Initializing...',
    searchPlaceholder: 'Search by course code, title, or name...',
    filterAll: 'All',
    noCoursesEmpty: 'No courses are currently available in the CHI catalog for this filter.',
    noEnrollmentsEmpty: 'You have not enrolled in any courses yet. Visit Course Registration to enroll.',
    noAnnouncementsEmpty: 'No official institute announcements match the selected filter.',
    noStudentsEmpty: 'No students have enrolled in your assigned courses yet.',
    saveProfile: 'Save Profile Changes',
    profileUpdated: 'Academic profile saved.',
    pinnedLabel: 'Pinned',
    categoryAcademic: 'Academic',
    categoryExam: 'Examinations',
    categoryRegistration: 'Registration',
    categoryGeneral: 'General',
    cancel: 'Cancel',
    save: 'Save',
    create: 'Create',
    confirmDrop: 'Drop this course?',
    loadingPortal: 'Loading CHI Student Portal...',
    officialPortalFooter: 'Cairo Higher Institute for Engineering, Computer Science & Management',
  },
  ar: {
    instituteNameEn: 'Cairo Higher Institute',
    instituteNameAr: 'معهد القاهرة العالي للهندسة وعلوم الحاسب والإدارة',
    instituteName: 'معهد القاهرة العالي للهندسة وعلوم الحاسب والإدارة',
    shortName: 'CHI',
    appName: 'بوابة طلاب معهد القاهرة العالي (CHI)',
    mainHeading: 'مرحباً بكم في معهد القاهرة العالي',
    subtitle: 'رحلتك الأكاديمية تبدأ من هنا.',
    dashboardGreeting: 'مرحباً بكم في بوابة طلاب CHI.',
    switchLang: 'English',
    loginTab: 'تسجيل الدخول',
    registerTab: 'تسجيل حساب جديد',
    signInWithGoogle: 'تسجيل الدخول عبر Google',
    completeRegWithGoogle: 'التسجيل والدخول عبر Google',
    saveRegistration: 'إتمام التسجيل في المعهد',
    signingIn: 'جارٍ التحقق...',
    signOut: 'تسجيل الخروج',
    emailLabel: 'البريد الأكاديمي',
    fullNameEnLabel: 'الاسم الكامل (بالإنجليزية)',
    fullNameArLabel: 'الاسم الكامل (بالعربية)',
    academicIdLabel: 'الرقم الجامعي / الوظيفي',
    roleLabel: 'الصفة الأكاديمية',
    departmentLabel: 'القسم العلمي',
    academicYearLabel: 'الفرقة الدراسية',
    phoneLabel: 'رقم الهاتف',
    nationalIdLabel: 'الرقم القومي (اختياري)',
    studentRole: 'طالب',
    instructorRole: 'عضو هيئة تدريس',
    adminRole: 'مدير النظام',
    facultyMember: 'عضو هيئة تدريس / إدارة',
    yearPrefix: 'الفرقة',
    engineeringDept: 'الهندسة',
    csDept: 'علوم الحاسب',
    managementDept: 'الإدارة',
    allDepts: 'جميع الأقسام',
    loginLead: 'ادخل إلى تسجيل المقررات والجداول الدراسية والنتائج والإعلانات الرسمية للمعهد.',
    registerLead: 'أنشئ ملفك الأكاديمي في معهد القاهرة العالي للوصول إلى بوابتك الإلكترونية.',
    completeProfileHeading: 'استكمال الملف الأكاديمي',
    completeProfileSub: 'تم التحقق من حساب Google الخاص بك. أكد القسم والرقم الأكاديمي للدخول إلى البوابة.',
    navDashboard: 'لوحة التحكم',
    navCourses: 'المقررات الدراسية',
    navRegistration: 'تسجيل المقررات',
    navSchedule: 'الجدول الدراسي',
    navGrades: 'الدرجات والسجل',
    navRoster: 'رصد الدرجات والحضور',
    navDirectory: 'دليل الأعضاء',
    navEnrollments: 'سجلات التسجيل',
    navAnnouncements: 'الإعلانات الرسمية',
    navProfile: 'الملف الأكاديمي',
    workspaceViewLabel: 'عرض البوابة',
    studentPortalTitle: 'لوحة تحكم الطالب',
    instructorPortalTitle: 'لوحة تحكم عضو هيئة التدريس',
    adminPortalTitle: 'لوحة تحكم الإدارة',
    kpiActiveCourses: 'المقررات المسجلة',
    kpiEnrolledCredits: 'الساعات المعتمدة',
    kpiCumulativeGpa: 'المعدل التراكمي',
    kpiAvgAttendance: 'متوسط الحضور',
    kpiAssignedCourses: 'المقررات المُسندة',
    kpiTotalStudents: 'الطلاب المسجلون',
    kpiGradedRecords: 'نتائج مرصودة',
    kpiPendingGrades: 'بانتظار الرصد',
    kpiTotalMembers: 'أعضاء البوابة',
    kpiTotalCourses: 'مقررات المعهد',
    kpiTotalEnrollments: 'إجمالي التسجيلات',
    kpiActiveNotices: 'الإعلانات الرسمية',
    enrollAction: 'تسجيل',
    dropAction: 'انسحاب',
    enrolledLabel: 'مسجل',
    completedLabel: 'مكتمل',
    droppedLabel: 'منسحب',
    openLabel: 'مفتوح',
    closedLabel: 'مغلق',
    courseCode: 'الكود',
    courseTitle: 'اسم المقرر',
    instructor: 'أستاذ المقرر',
    credits: 'الساعات',
    semester: 'الفصل الدراسي',
    schedule: 'الموعد',
    room: 'القاعة / المعمل',
    capacity: 'السعة',
    status: 'الحالة',
    actions: 'إجراءات',
    midterm: 'أعمال السنة/الميدتيرم (30)',
    coursework: 'التطبيقات (20)',
    finalExam: 'النهائي (50)',
    totalScore: 'المجموع (100)',
    letterGrade: 'التقدير',
    attendance: 'نسبة الحضور %',
    studentName: 'اسم الطالب',
    academicId: 'الرقم الجامعي',
    saveGrade: 'حفظ الدرجة',
    gradeSaved: 'تم تحديث الدرجة',
    addCourse: 'إضافة مقرر',
    editCourse: 'تعديل مقرر',
    deleteCourse: 'حذف',
    publishNotice: 'نشر إعلان رسمي',
    seedCatalog: 'تهيئة المقررات التجريبية للمعهد',
    seeding: 'جارٍ التهيئة...',
    searchPlaceholder: 'ابحث بكود المقرر أو الاسم...',
    filterAll: 'الكل',
    noCoursesEmpty: 'لا توجد مقررات متاحة حالياً لهذا التصنيف في معهد القاهرة العالي.',
    noEnrollmentsEmpty: 'لم تسجل في أي مقرر بعد. انتقل إلى تسجيل المقررات للاختيار.',
    noAnnouncementsEmpty: 'لا توجد إعلانات رسمية مطابقة للتصنيف المحدد.',
    noStudentsEmpty: 'لا يوجد طلاب مسجلون في مقرراتك حتى الآن.',
    saveProfile: 'حفظ بيانات الملف',
    profileUpdated: 'تم تحديث الملف الأكاديمي بنجاح.',
    pinnedLabel: 'مثبت',
    categoryAcademic: 'أكاديمي',
    categoryExam: 'امتحانات',
    categoryRegistration: 'تسجيل',
    categoryGeneral: 'عام',
    cancel: 'إلغاء',
    save: 'حفظ',
    create: 'إنشاء',
    confirmDrop: 'تأكيد الانسحاب من المقرر؟',
    loadingPortal: 'جارٍ تحميل بوابة طلاب CHI...',
    officialPortalFooter: 'معهد القاهرة العالي للهندسة وعلوم الحاسب والإدارة',
  },
};

export function getDepartmentLabel(dept: Department | 'all', lang: Language): string {
  const t = TRANSLATIONS[lang];
  switch (dept) {
    case 'engineering':
      return t.engineeringDept;
    case 'cs':
      return t.csDept;
    case 'management':
      return t.managementDept;
    case 'all':
      return t.allDepts;
  }
}

export function getRoleLabel(role: UserRole, lang: Language): string {
  const t = TRANSLATIONS[lang];
  switch (role) {
    case 'student':
      return t.studentRole;
    case 'instructor':
      return t.instructorRole;
    case 'admin':
      return t.adminRole;
  }
}

export function getCategoryLabel(category: AnnouncementCategory, lang: Language): string {
  const t = TRANSLATIONS[lang];
  switch (category) {
    case 'academic':
      return t.categoryAcademic;
    case 'exam':
      return t.categoryExam;
    case 'registration':
      return t.categoryRegistration;
    case 'general':
      return t.categoryGeneral;
  }
}
