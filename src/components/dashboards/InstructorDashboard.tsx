import { FormEvent, useMemo, useState } from 'react';
import { Bell, CheckCircle2, Plus, Save } from 'lucide-react';
import { CHILogo } from '../CHILogo';
import { AnnouncementsFeed } from '../AnnouncementsFeed';
import { ProfileView } from '../ProfileView';
import type { PortalTab } from '../Sidebar';
import { getDepartmentLabel, TRANSLATIONS } from '../../i18n/translations';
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
} from '../../types/portal';
import type { CreateAnnouncementInput, SaveCourseInput } from '../../lib/portalService';

interface InstructorDashboardProps {
  lang: Language;
  profile: UserProfile;
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  courses: Course[];
  enrollments: Enrollment[];
  announcements: Announcement[];
  onCreateCourse: (input: SaveCourseInput) => Promise<void>;
  onSaveGrade: (
    enrollmentId: string,
    midterm: number,
    coursework: number,
    finalScore: number,
    attendance: number,
    finalizeGrade: boolean
  ) => Promise<void>;
  onCreateAnnouncement: (input: CreateAnnouncementInput) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
  onProfileUpdated: (updated: UserProfile) => void;
}

interface DraftScores {
  midterm: number;
  coursework: number;
  finalScore: number;
  attendance: number;
  finalize: boolean;
}

export function InstructorDashboard({
  lang,
  profile,
  activeTab,
  onSelectTab,
  courses,
  enrollments,
  announcements,
  onCreateCourse,
  onSaveGrade,
  onCreateAnnouncement,
  onDeleteAnnouncement,
  onProfileUpdated,
}: InstructorDashboardProps) {
  const t = TRANSLATIONS[lang];

  const myCourses = useMemo(
    () => courses.filter((c) => c.instructorId === profile.uid),
    [courses, profile.uid]
  );

  const myEnrollments = useMemo(
    () =>
      enrollments.filter(
        (e) => e.instructorId === profile.uid && e.status !== 'dropped'
      ),
    [enrollments, profile.uid]
  );

  const [selectedCourseId, setSelectedCourseId] = useState<string>('all');
  const [drafts, setDrafts] = useState<Record<string, DraftScores>>({});
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [savedRowId, setSavedRowId] = useState<string | null>(null);

  // New Course modal/panel state
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseCode, setCourseCode] = useState('CS-312');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseTitleAr, setCourseTitleAr] = useState('');
  const [courseDept, setCourseDept] = useState<Department>(profile.department);
  const [courseCredits, setCourseCredits] = useState(3);
  const [courseSchedule, setCourseSchedule] = useState('Sun & Tue 11:00 - 12:30');
  const [courseRoom, setCourseRoom] = useState('Hall B-204');
  const [courseCapacity, setCourseCapacity] = useState(80);
  const [creatingCourse, setCreatingCourse] = useState(false);

  // New Announcement form state
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeTitleAr, setNoticeTitleAr] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeBodyAr, setNoticeBodyAr] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<AnnouncementCategory>('academic');
  const [noticeDept, setNoticeDept] = useState<AnnouncementDepartment>(profile.department);
  const [creatingNotice, setCreatingNotice] = useState(false);

  const visibleRoster = useMemo(() => {
    if (selectedCourseId === 'all') return myEnrollments;
    return myEnrollments.filter((e) => e.courseId === selectedCourseId);
  }, [myEnrollments, selectedCourseId]);

  const gradedCount = myEnrollments.filter((e) => e.status === 'completed').length;
  const pendingCount = myEnrollments.filter((e) => e.status === 'enrolled').length;

  function getDraft(item: Enrollment): DraftScores {
    return (
      drafts[item.id] || {
        midterm: item.midtermScore,
        coursework: item.courseworkScore,
        finalScore: item.finalScore,
        attendance: item.attendanceRate,
        finalize: item.status === 'completed',
      }
    );
  }

  function updateDraft(id: string, item: Enrollment, patch: Partial<DraftScores>) {
    const base = getDraft(item);
    setDrafts((prev) => ({ ...prev, [id]: { ...base, ...patch } }));
  }

  async function handleSaveRow(item: Enrollment) {
    const d = getDraft(item);
    setSavingRowId(item.id);
    setSavedRowId(null);
    try {
      await onSaveGrade(
        item.id,
        d.midterm,
        d.coursework,
        d.finalScore,
        d.attendance,
        d.finalize
      );
      setSavedRowId(item.id);
      setTimeout(() => setSavedRowId((curr) => (curr === item.id ? null : curr)), 2500);
    } finally {
      setSavingRowId(null);
    }
  }

  async function handleCreateCourseSubmit(e: FormEvent) {
    e.preventDefault();
    setCreatingCourse(true);
    try {
      await onCreateCourse({
        code: courseCode,
        title: courseTitle,
        titleAr: courseTitleAr || courseTitle,
        department: courseDept,
        credits: courseCredits,
        semester: 'Fall 2026',
        schedule: courseSchedule,
        room: courseRoom,
        instructorId: profile.uid,
        instructorName: profile.fullName,
        instructorNameAr: profile.fullNameAr || profile.fullName,
        capacity: courseCapacity,
        status: 'open' as CourseStatus,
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
        authorRole: 'instructor',
        pinned: false,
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

  const facultyDisplayName =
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
      <section className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <CHILogo size="lg" />
          <div>
            <p className="text-xs font-semibold text-[#7C1232]">
              {t.instituteName} · {t.instructorPortalTitle}
            </p>
            <h1 className="text-2xl font-bold text-neutral-900 mt-1">
              {t.dashboardGreeting}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              {facultyDisplayName} ·{' '}
              <span className="font-mono-tabular text-neutral-800">
                {profile.academicId}
              </span>{' '}
              · {getDepartmentLabel(profile.department, lang)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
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
          <p className="text-xs font-medium text-neutral-500">{t.kpiAssignedCourses}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1.5 font-mono-tabular">
            {myCourses.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiTotalStudents}</p>
          <p className="text-2xl font-bold text-[#7C1232] mt-1.5 font-mono-tabular">
            {myEnrollments.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiGradedRecords}</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1.5 font-mono-tabular">
            {gradedCount}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiPendingGrades}</p>
          <p className="text-2xl font-bold text-[#E67E00] mt-1.5 font-mono-tabular">
            {pendingCount}
          </p>
        </div>
      </section>

      {/* Create Course Form (when toggled) */}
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
              className="text-xs font-semibold text-neutral-500 hover:text-neutral-900"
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
                placeholder="Software Engineering"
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
                placeholder="هندسة البرمجيات"
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
                {t.credits}
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={courseCredits}
                onChange={(e) => setCourseCredits(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm font-mono-tabular"
              />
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

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-neutral-700">
                {t.capacity}
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={courseCapacity}
                onChange={(e) => setCourseCapacity(Number(e.target.value))}
                className="w-24 px-3 py-1.5 rounded-lg border border-neutral-300 text-sm font-mono-tabular"
              />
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

      {/* Assigned Courses Section */}
      {(activeTab === 'overview' || activeTab === 'courses') && (
        <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-neutral-900">{t.navCourses}</h2>
            <span className="text-xs font-mono-tabular text-neutral-500">
              {myCourses.length}
            </span>
          </div>

          {myCourses.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              {t.noCoursesEmpty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-[#F6F7F9] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                    <th className="py-3 px-4 text-start">{t.courseCode}</th>
                    <th className="py-3 px-4 text-start">{t.courseTitle}</th>
                    <th className="py-3 px-4 text-start">{t.departmentLabel}</th>
                    <th className="py-3 px-4 text-start">{t.schedule}</th>
                    <th className="py-3 px-4 text-start">{t.room}</th>
                    <th className="py-3 px-4 text-end">{t.credits}</th>
                    <th className="py-3 px-4 text-start">{t.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {myCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F6F7F9]/60">
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#7C1232]">
                        {c.code}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-neutral-900">
                        {lang === 'ar' ? c.titleAr || c.title : c.title}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-700">
                        {getDepartmentLabel(c.department, lang)}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600 text-xs">{c.schedule}</td>
                      <td className="py-3.5 px-4 text-neutral-700">{c.room}</td>
                      <td className="py-3.5 px-4 text-end font-mono-tabular">{c.credits}</td>
                      <td className="py-3.5 px-4 text-xs font-medium">
                        {c.status === 'open' ? t.openLabel : t.closedLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Grading & Attendance Roster */}
      {(activeTab === 'overview' || activeTab === 'roster') && (
        <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-neutral-900">{t.navRoster}</h2>

            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold bg-white"
            >
              <option value="all">{t.filterAll}</option>
              {myCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {lang === 'ar' ? c.titleAr || c.title : c.title}
                </option>
              ))}
            </select>
          </div>

          {visibleRoster.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              {t.noStudentsEmpty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-[#F6F7F9] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                    <th className="py-3 px-4 text-start">{t.academicId}</th>
                    <th className="py-3 px-4 text-start">{t.studentName}</th>
                    <th className="py-3 px-4 text-start">{t.courseCode}</th>
                    <th className="py-3 px-4 text-end">{t.midterm}</th>
                    <th className="py-3 px-4 text-end">{t.coursework}</th>
                    <th className="py-3 px-4 text-end">{t.finalExam}</th>
                    <th className="py-3 px-4 text-end">{t.attendance}</th>
                    <th className="py-3 px-4 text-start">{t.completedLabel}</th>
                    <th className="py-3 px-4 text-end">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {visibleRoster.map((item) => {
                    const d = getDraft(item);
                    const sName =
                      lang === 'ar'
                        ? item.studentNameAr || item.studentName
                        : item.studentName;

                    return (
                      <tr key={item.id} className="hover:bg-[#F6F7F9]/60">
                        <td className="py-3 px-4 font-mono-tabular text-xs text-[#7C1232] whitespace-nowrap">
                          {item.studentAcademicId}
                        </td>
                        <td className="py-3 px-4 font-medium text-neutral-900">
                          {sName}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-xs">
                          {item.courseCode}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <input
                            type="number"
                            min={0}
                            max={30}
                            value={d.midterm}
                            onChange={(e) =>
                              updateDraft(item.id, item, {
                                midterm: Number(e.target.value),
                              })
                            }
                            className="w-16 px-2 py-1 rounded border border-neutral-300 text-end font-mono-tabular text-xs"
                          />
                        </td>
                        <td className="py-3 px-4 text-end">
                          <input
                            type="number"
                            min={0}
                            max={20}
                            value={d.coursework}
                            onChange={(e) =>
                              updateDraft(item.id, item, {
                                coursework: Number(e.target.value),
                              })
                            }
                            className="w-16 px-2 py-1 rounded border border-neutral-300 text-end font-mono-tabular text-xs"
                          />
                        </td>
                        <td className="py-3 px-4 text-end">
                          <input
                            type="number"
                            min={0}
                            max={50}
                            value={d.finalScore}
                            onChange={(e) =>
                              updateDraft(item.id, item, {
                                finalScore: Number(e.target.value),
                              })
                            }
                            className="w-16 px-2 py-1 rounded border border-neutral-300 text-end font-mono-tabular text-xs"
                          />
                        </td>
                        <td className="py-3 px-4 text-end">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={d.attendance}
                            onChange={(e) =>
                              updateDraft(item.id, item, {
                                attendance: Number(e.target.value),
                              })
                            }
                            className="w-16 px-2 py-1 rounded border border-neutral-300 text-end font-mono-tabular text-xs"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <label className="inline-flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={d.finalize}
                              onChange={(e) =>
                                updateDraft(item.id, item, {
                                  finalize: e.target.checked,
                                })
                              }
                              className="accent-[#7C1232]"
                            />
                            <span className="font-mono-tabular">{item.letterGrade}</span>
                          </label>
                        </td>
                        <td className="py-3 px-4 text-end whitespace-nowrap">
                          <button
                            type="button"
                            disabled={savingRowId === item.id}
                            onClick={() => void handleSaveRow(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] disabled:opacity-60 text-white text-xs font-semibold"
                          >
                            {savedRowId === item.id ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{t.gradeSaved}</span>
                              </>
                            ) : (
                              <>
                                <Save className="w-3.5 h-3.5" />
                                <span>{t.saveGrade}</span>
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Announcements Composer + Feed */}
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
                <div className="flex items-center gap-3">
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
            canDelete={(item) => item.authorId === profile.uid}
            onDelete={onDeleteAnnouncement}
          />
        </div>
      )}
    </div>
  );
}
