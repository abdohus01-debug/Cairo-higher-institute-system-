import { FormEvent, useMemo, useState } from 'react';
import { Bell, Database, Plus, Search, Trash2 } from 'lucide-react';
import { CHILogo } from '../CHILogo';
import { AnnouncementsFeed } from '../AnnouncementsFeed';
import { ProfileView } from '../ProfileView';
import type { PortalTab } from '../Sidebar';
import { getDepartmentLabel, getRoleLabel, TRANSLATIONS } from '../../i18n/translations';
import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementDepartment,
  Course,
  CourseStatus,
  Department,
  Enrollment,
  Language,
  UserProfile,
  UserRole,
} from '../../types/portal';
import type { CreateAnnouncementInput, SaveCourseInput } from '../../lib/portalService';

interface AdminDashboardProps {
  lang: Language;
  profile: UserProfile;
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  users: UserProfile[];
  courses: Course[];
  enrollments: Enrollment[];
  announcements: Announcement[];
  catalogSeeded: boolean;
  onSeedCatalog: () => Promise<void>;
  onCreateCourse: (input: SaveCourseInput) => Promise<void>;
  onUpdateCourseStatus: (courseId: string, status: CourseStatus) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onAdminUpdateMember: (
    uid: string,
    role: UserRole,
    department: Department,
    academicYear: number
  ) => Promise<void>;
  onCreateAnnouncement: (input: CreateAnnouncementInput) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
  onProfileUpdated: (updated: UserProfile) => void;
}

export function AdminDashboard({
  lang,
  profile,
  activeTab,
  onSelectTab,
  users,
  courses,
  enrollments,
  announcements,
  catalogSeeded,
  onSeedCatalog,
  onCreateCourse,
  onUpdateCourseStatus,
  onDeleteCourse,
  onAdminUpdateMember,
  onCreateAnnouncement,
  onDeleteAnnouncement,
  onProfileUpdated,
}: AdminDashboardProps) {
  const t = TRANSLATIONS[lang];
  const [seeding, setSeeding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Course creation state
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseCode, setCourseCode] = useState('ENG-301');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseTitleAr, setCourseTitleAr] = useState('');
  const [courseDept, setCourseDept] = useState<Department>('engineering');
  const [courseCredits, setCourseCredits] = useState(3);
  const [courseSchedule, setCourseSchedule] = useState('Mon & Wed 10:00 - 11:30');
  const [courseRoom, setCourseRoom] = useState('Hall E-301');
  const [courseCapacity, setCourseCapacity] = useState(100);
  const [instructorUid, setInstructorUid] = useState(profile.uid);
  const [creatingCourse, setCreatingCourse] = useState(false);

  // Notice creation state
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeTitleAr, setNoticeTitleAr] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeBodyAr, setNoticeBodyAr] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<AnnouncementCategory>('academic');
  const [noticeDept, setNoticeDept] = useState<AnnouncementDepartment>('all');
  const [noticePinned, setNoticePinned] = useState(true);
  const [creatingNotice, setCreatingNotice] = useState(false);

  const facultyCandidates = useMemo(
    () => users.filter((u) => u.role === 'instructor' || u.role === 'admin'),
    [users]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.titleAr.toLowerCase().includes(q)
    );
  }, [courses, searchQuery]);

  async function handleSeed() {
    setSeeding(true);
    try {
      await onSeedCatalog();
    } finally {
      setSeeding(false);
    }
  }

  async function handleCreateCourseSubmit(e: FormEvent) {
    e.preventDefault();
    setCreatingCourse(true);
    try {
      const selectedInst =
        users.find((u) => u.uid === instructorUid) || profile;
      await onCreateCourse({
        code: courseCode,
        title: courseTitle,
        titleAr: courseTitleAr || courseTitle,
        department: courseDept,
        credits: courseCredits,
        semester: 'Fall 2026',
        schedule: courseSchedule,
        room: courseRoom,
        instructorId: selectedInst.uid,
        instructorName: selectedInst.fullName,
        instructorNameAr: selectedInst.fullNameAr || selectedInst.fullName,
        capacity: courseCapacity,
        status: 'open',
      });
      setCourseTitle('');
      setCourseTitleAr('');
      setShowCourseForm(false);
    } finally {
      setCreatingCourse(false);
    }
  }

  async function handleCreateNoticeSubmit(e: FormEvent) {
    e.preventDefault();
    setCreatingNotice(true);
    try {
      await onCreateAnnouncement({
        title: noticeTitle,
        titleAr: noticeTitleAr || noticeTitle,
        body: noticeBody,
        bodyAr: noticeBodyAr || noticeBody,
        category: noticeCategory,
        department: noticeDept,
        authorId: profile.uid,
        authorName: profile.fullName,
        authorNameAr: profile.fullNameAr || profile.fullName,
        authorRole: 'admin',
        pinned: noticePinned,
      });
      setNoticeTitle('');
      setNoticeTitleAr('');
      setNoticeBody('');
      setNoticeBodyAr('');
      setShowNoticeForm(false);
    } finally {
      setCreatingNotice(false);
    }
  }

  const adminDisplayName =
    lang === 'ar' ? profile.fullNameAr || profile.fullName : profile.fullName;

  if (activeTab === 'profile') {
    return (
      <ProfileView
        lang={lang}
        profile={profile}
        onProfileUpdated={onProfileUpdated}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Institutional Welcome Header with Official CHI Logo */}
      <section className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <CHILogo size="lg" />
          <div>
            <p className="text-xs font-semibold text-[#7C1232]">
              {t.instituteName} · {t.adminPortalTitle}
            </p>
            <h1 className="text-2xl font-bold text-neutral-900 mt-1">
              {t.dashboardGreeting}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              {adminDisplayName} ·{' '}
              <span className="font-mono-tabular text-neutral-800">
                {profile.academicId}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!catalogSeeded && courses.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeed()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E67E00] hover:bg-[#C96E00] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? t.seeding : t.seedCatalog}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setShowNoticeForm((v) => !v);
              onSelectTab('announcements');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Bell className="w-4 h-4 text-[#E67E00]" />
            <span>{t.publishNotice}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowCourseForm((v) => !v);
              onSelectTab('courses');
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t.addCourse}</span>
          </button>
        </div>
      </section>

      {/* 4-Column Tabular KPI Strip */}
      <section className="bg-white border border-neutral-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-neutral-200">
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiTotalMembers}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1.5 font-mono-tabular">
            {users.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiTotalCourses}</p>
          <p className="text-2xl font-bold text-[#7C1232] mt-1.5 font-mono-tabular">
            {courses.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiTotalEnrollments}</p>
          <p className="text-2xl font-bold text-[#E67E00] mt-1.5 font-mono-tabular">
            {enrollments.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiActiveNotices}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1.5 font-mono-tabular">
            {announcements.length}
          </p>
        </div>
      </section>

      {/* Course Creation Form */}
      {showCourseForm && (
        <form
          onSubmit={handleCreateCourseSubmit}
          className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
            <h2 className="text-base font-bold text-neutral-900">{t.addCourse}</h2>
            <button
              type="button"
              onClick={() => setShowCourseForm(false)}
              className="text-xs font-semibold text-neutral-500"
            >
              {t.cancel}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.courseCode}
              </label>
              <input
                type="text"
                required
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm font-mono-tabular"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.courseTitle} (EN)
              </label>
              <input
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Structural Analysis"
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.courseTitle} (AR)
              </label>
              <input
                type="text"
                dir="rtl"
                value={courseTitleAr}
                onChange={(e) => setCourseTitleAr(e.target.value)}
                placeholder="تحليل المنشآت"
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.departmentLabel}
              </label>
              <select
                value={courseDept}
                onChange={(e) => setCourseDept(e.target.value as Department)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white"
              >
                <option value="engineering">{t.engineeringDept}</option>
                <option value="cs">{t.csDept}</option>
                <option value="management">{t.managementDept}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.instructor}
              </label>
              <select
                value={instructorUid}
                onChange={(e) => setInstructorUid(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm bg-white"
              >
                {facultyCandidates.map((u) => (
                  <option key={u.uid} value={u.uid}>
                    {lang === 'ar' ? u.fullNameAr || u.fullName : u.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.schedule}
              </label>
              <input
                type="text"
                required
                value={courseSchedule}
                onChange={(e) => setCourseSchedule(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                {t.room}
              </label>
              <input
                type="text"
                required
                value={courseRoom}
                onChange={(e) => setCourseRoom(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-neutral-700">
                  {t.credits}
                </label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={courseCredits}
                  onChange={(e) => setCourseCredits(Number(e.target.value))}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm font-mono-tabular"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-neutral-700">
                  {t.capacity}
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={courseCapacity}
                  onChange={(e) => setCourseCapacity(Number(e.target.value))}
                  className="w-24 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm font-mono-tabular"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={creatingCourse}
              className="px-5 py-2 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] text-white text-sm font-semibold"
            >
              {t.create}
            </button>
          </div>
        </form>
      )}

      {/* Courses Catalog Management */}
      {(activeTab === 'overview' || activeTab === 'courses') && (
        <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-bold text-neutral-900">{t.navCourses}</h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-neutral-400 absolute start-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full ps-9 pe-3 py-1.5 rounded-lg border border-neutral-300 text-xs"
              />
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <p className="text-sm text-neutral-500">{t.noCoursesEmpty}</p>
              {!catalogSeeded && courses.length === 0 && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeed()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E67E00] hover:bg-[#C96E00] text-white text-sm font-semibold"
                >
                  <Database className="w-4 h-4" />
                  <span>{seeding ? t.seeding : t.seedCatalog}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-[#F6F7F9] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                    <th className="py-3 px-4 text-start">{t.courseCode}</th>
                    <th className="py-3 px-4 text-start">{t.courseTitle}</th>
                    <th className="py-3 px-4 text-start">{t.departmentLabel}</th>
                    <th className="py-3 px-4 text-start">{t.instructor}</th>
                    <th className="py-3 px-4 text-end">{t.credits}</th>
                    <th className="py-3 px-4 text-start">{t.status}</th>
                    <th className="py-3 px-4 text-end">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F6F7F9]/60">
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#7C1232] whitespace-nowrap">
                        {c.code}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-neutral-900">
                        <div>{lang === 'ar' ? c.titleAr || c.title : c.title}</div>
                        <div className="text-xs text-neutral-500 mt-0.5">
                          {c.schedule} · {c.room}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                        {getDepartmentLabel(c.department, lang)}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700">
                        {lang === 'ar'
                          ? c.instructorNameAr || c.instructorName
                          : c.instructorName}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono-tabular">{c.credits}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.status}
                          onChange={(e) =>
                            void onUpdateCourseStatus(c.id, e.target.value as CourseStatus)
                          }
                          className="px-2.5 py-1 rounded border border-neutral-300 text-xs bg-white font-medium"
                        >
                          <option value="open">{t.openLabel}</option>
                          <option value="closed">{t.closedLabel}</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => void onDeleteCourse(c.id)}
                          aria-label={t.deleteCourse}
                          className="p-1.5 rounded text-neutral-400 hover:text-[#7C1232] hover:bg-[#FDF2F4]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* User Directory & Role Assignment */}
      {(activeTab === 'overview' || activeTab === 'directory') && (
        <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">{t.navDirectory}</h2>
            <span className="text-xs font-mono-tabular text-neutral-500">
              {users.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start border-collapse">
              <thead>
                <tr className="bg-[#F6F7F9] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                  <th className="py-3 px-4 text-start">{t.academicId}</th>
                  <th className="py-3 px-4 text-start">{t.studentName}</th>
                  <th className="py-3 px-4 text-start">{t.emailLabel}</th>
                  <th className="py-3 px-4 text-start">{t.departmentLabel}</th>
                  <th className="py-3 px-4 text-start">{t.roleLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {users.map((u) => (
                  <tr key={u.uid} className="hover:bg-[#F6F7F9]/60">
                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#7C1232] whitespace-nowrap">
                      {u.academicId}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-neutral-900">
                      {lang === 'ar' ? u.fullNameAr || u.fullName : u.fullName}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono-tabular text-neutral-600">
                      {u.email}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.department}
                        onChange={(e) =>
                          void onAdminUpdateMember(
                            u.uid,
                            u.role,
                            e.target.value as Department,
                            u.academicYear
                          )
                        }
                        className="px-2.5 py-1 rounded border border-neutral-300 text-xs bg-white"
                      >
                        <option value="engineering">{t.engineeringDept}</option>
                        <option value="cs">{t.csDept}</option>
                        <option value="management">{t.managementDept}</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          void onAdminUpdateMember(
                            u.uid,
                            e.target.value as UserRole,
                            u.department,
                            u.academicYear
                          )
                        }
                        className="px-2.5 py-1 rounded border border-neutral-300 text-xs bg-white font-semibold"
                      >
                        <option value="student">{getRoleLabel('student', lang)}</option>
                        <option value="instructor">
                          {getRoleLabel('instructor', lang)}
                        </option>
                        <option value="admin">{getRoleLabel('admin', lang)}</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* System-Wide Enrollments */}
      {activeTab === 'enrollments' && (
        <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">{t.navEnrollments}</h2>
            <span className="text-xs font-mono-tabular text-neutral-500">
              {enrollments.length}
            </span>
          </div>

          {enrollments.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              {t.noEnrollmentsEmpty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-[#F6F7F9] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                    <th className="py-3 px-4 text-start">{t.academicId}</th>
                    <th className="py-3 px-4 text-start">{t.studentName}</th>
                    <th className="py-3 px-4 text-start">{t.courseCode}</th>
                    <th className="py-3 px-4 text-start">{t.courseTitle}</th>
                    <th className="py-3 px-4 text-end">{t.totalScore}</th>
                    <th className="py-3 px-4 text-start">{t.letterGrade}</th>
                    <th className="py-3 px-4 text-start">{t.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {enrollments.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F6F7F9]/60">
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-[#7C1232]">
                        {item.studentAcademicId}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-neutral-900">
                        {lang === 'ar'
                          ? item.studentNameAr || item.studentName
                          : item.studentName}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs">
                        {item.courseCode}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700">
                        {lang === 'ar'
                          ? item.courseTitleAr || item.courseTitle
                          : item.courseTitle}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono-tabular">
                        {item.totalScore}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular font-bold text-[#7C1232]">
                        {item.letterGrade}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium">
                        {item.status === 'enrolled'
                          ? t.enrolledLabel
                          : item.status === 'completed'
                          ? t.completedLabel
                          : t.droppedLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Official Announcements Composer + Feed */}
      {activeTab === 'announcements' && (
        <div className="space-y-6">
          {showNoticeForm && (
            <form
              onSubmit={handleCreateNoticeSubmit}
              className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                <h2 className="text-base font-bold text-neutral-900">
                  {t.publishNotice}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowNoticeForm(false)}
                  className="text-xs font-semibold text-neutral-500"
                >
                  {t.cancel}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  minLength={3}
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="Title (English)"
                  className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={noticeTitleAr}
                  onChange={(e) => setNoticeTitleAr(e.target.value)}
                  placeholder="العنوان (بالعربية)"
                  className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="Announcement details (English)..."
                  className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm"
                />
                <textarea
                  dir="rtl"
                  rows={3}
                  value={noticeBodyAr}
                  onChange={(e) => setNoticeBodyAr(e.target.value)}
                  placeholder="تفاصيل الإعلان (بالعربية)..."
                  className="w-full px-3.5 py-2 rounded-lg border border-neutral-300 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={noticeCategory}
                    onChange={(e) =>
                      setNoticeCategory(e.target.value as AnnouncementCategory)
                    }
                    className="px-3 py-2 rounded-lg border border-neutral-300 text-xs bg-white"
                  >
                    <option value="academic">{t.categoryAcademic}</option>
                    <option value="exam">{t.categoryExam}</option>
                    <option value="registration">{t.categoryRegistration}</option>
                    <option value="general">{t.categoryGeneral}</option>
                  </select>
                  <select
                    value={noticeDept}
                    onChange={(e) =>
                      setNoticeDept(e.target.value as AnnouncementDepartment)
                    }
                    className="px-3 py-2 rounded-lg border border-neutral-300 text-xs bg-white"
                  >
                    <option value="all">{t.allDepts}</option>
                    <option value="engineering">{t.engineeringDept}</option>
                    <option value="cs">{t.csDept}</option>
                    <option value="management">{t.managementDept}</option>
                  </select>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noticePinned}
                      onChange={(e) => setNoticePinned(e.target.checked)}
                      className="accent-[#7C1232]"
                    />
                    <span>{t.pinnedLabel}</span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={creatingNotice}
                  className="px-5 py-2 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] text-white text-sm font-semibold"
                >
                  {t.publishNotice}
                </button>
              </div>
            </form>
          )}

          <AnnouncementsFeed
            lang={lang}
            announcements={announcements}
            canDelete={() => true}
            onDelete={onDeleteAnnouncement}
          />
        </div>
      )}
    </div>
  );
}
