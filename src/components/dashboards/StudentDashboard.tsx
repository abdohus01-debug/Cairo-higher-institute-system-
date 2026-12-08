import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { CHILogo } from '../CHILogo';
import { AnnouncementsFeed } from '../AnnouncementsFeed';
import { ProfileView } from '../ProfileView';
import type { PortalTab } from '../Sidebar';
import { getDepartmentLabel, TRANSLATIONS } from '../../i18n/translations';
import {
  Announcement,
  calculateCumulativeGpa,
  Course,
  Department,
  Enrollment,
  Language,
  UserProfile,
} from '../../types/portal';

interface StudentDashboardProps {
  lang: Language;
  profile: UserProfile;
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  courses: Course[];
  enrollments: Enrollment[];
  announcements: Announcement[];
  onEnrollCourse: (course: Course) => Promise<void>;
  onDropEnrollment: (enrollmentId: string) => Promise<void>;
  onProfileUpdated: (updated: UserProfile) => void;
}

export function StudentDashboard({
  lang,
  profile,
  activeTab,
  onSelectTab,
  courses,
  enrollments,
  announcements,
  onEnrollCourse,
  onDropEnrollment,
  onProfileUpdated,
}: StudentDashboardProps) {
  const t = TRANSLATIONS[lang];
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState<'all' | Department>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDropId, setConfirmDropId] = useState<string | null>(null);

  const activeEnrollments = useMemo(
    () => enrollments.filter((e) => e.status === 'enrolled'),
    [enrollments]
  );

  const enrolledCourseIds = useMemo(
    () => new Set(activeEnrollments.map((e) => e.courseId)),
    [activeEnrollments]
  );

  const totalCredits = useMemo(
    () => activeEnrollments.reduce((acc, item) => acc + item.credits, 0),
    [activeEnrollments]
  );

  const cumulativeGpa = useMemo(
    () => calculateCumulativeGpa(enrollments),
    [enrollments]
  );

  const avgAttendance = useMemo(() => {
    const nonDropped = enrollments.filter((e) => e.status !== 'dropped');
    if (nonDropped.length === 0) return '100%';
    const avg =
      nonDropped.reduce((sum, item) => sum + item.attendanceRate, 0) /
      nonDropped.length;
    return `${Math.round(avg)}%`;
  }, [enrollments]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesDept = deptFilter === 'all' || course.department === deptFilter;
      const matchesQuery =
        !q ||
        course.code.toLowerCase().includes(q) ||
        course.title.toLowerCase().includes(q) ||
        course.titleAr.toLowerCase().includes(q) ||
        course.instructorName.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [courses, deptFilter, searchQuery]);

  const courseLookup = useMemo(() => {
    const map = new Map<string, Course>();
    for (const c of courses) map.set(c.id, c);
    return map;
  }, [courses]);

  async function handleEnroll(course: Course) {
    setBusyId(course.id);
    try {
      await onEnrollCourse(course);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDrop(enrollmentId: string) {
    setBusyId(enrollmentId);
    try {
      await onDropEnrollment(enrollmentId);
      setConfirmDropId(null);
    } finally {
      setBusyId(null);
    }
  }

  const studentDisplayName =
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

  if (activeTab === 'announcements') {
    return <AnnouncementsFeed lang={lang} announcements={announcements} />;
  }

  return (
    <div className="space-y-6">
      {/* Institutional Welcome Header with Official CHI Logo */}
      <section className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <CHILogo size="lg" />
          <div>
            <p className="text-xs font-semibold text-[#7C1232]">
              {t.instituteName} · {t.studentPortalTitle}
            </p>
            <h1 className="text-2xl font-bold text-neutral-900 mt-1">
              {t.dashboardGreeting}
            </h1>
            <p className="text-sm text-neutral-600 mt-1">
              {studentDisplayName} ·{' '}
              <span className="font-mono-tabular text-neutral-800">
                {profile.academicId}
              </span>{' '}
              · {getDepartmentLabel(profile.department, lang)}
              {profile.academicYear > 0
                ? ` · ${t.yearPrefix} ${profile.academicYear}`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {activeTab !== 'registration' && (
            <button
              type="button"
              onClick={() => onSelectTab('registration')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{t.navRegistration}</span>
            </button>
          )}
        </div>
      </section>

      {/* 4-Column Tabular KPI Strip */}
      <section className="bg-white border border-neutral-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-neutral-200">
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiActiveCourses}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1.5 font-mono-tabular">
            {activeEnrollments.length}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiEnrolledCredits}</p>
          <p className="text-2xl font-bold text-[#7C1232] mt-1.5 font-mono-tabular">
            {totalCredits}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiCumulativeGpa}</p>
          <p className="text-2xl font-bold text-[#E67E00] mt-1.5 font-mono-tabular">
            {cumulativeGpa}
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-neutral-500">{t.kpiAvgAttendance}</p>
          <p className="text-2xl font-bold text-neutral-900 mt-1.5 font-mono-tabular">
            {avgAttendance}
          </p>
        </div>
      </section>

      {/* Overview / Schedule / Grades Tables */}
      {(activeTab === 'overview' || activeTab === 'schedule' || activeTab === 'grades') && (
        <section className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-neutral-900">
              {activeTab === 'grades'
                ? t.navGrades
                : activeTab === 'schedule'
                ? t.navSchedule
                : t.navCourses}
            </h2>
            <span className="text-xs text-neutral-500 font-mono-tabular">
              {enrollments.length} {lang === 'ar' ? 'سجلات' : 'records'}
            </span>
          </div>

          {enrollments.length === 0 ? (
            <div className="p-10 text-center space-y-4">
              <p className="text-sm text-neutral-600">{t.noEnrollmentsEmpty}</p>
              <button
                type="button"
                onClick={() => onSelectTab('registration')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{t.navRegistration}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start border-collapse">
                <thead>
                  <tr className="bg-[#F6F7F9] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                    <th className="py-3 px-4 text-start">{t.courseCode}</th>
                    <th className="py-3 px-4 text-start">{t.courseTitle}</th>
                    {activeTab === 'schedule' ? (
                      <>
                        <th className="py-3 px-4 text-start">{t.schedule}</th>
                        <th className="py-3 px-4 text-start">{t.room}</th>
                        <th className="py-3 px-4 text-start">{t.instructor}</th>
                      </>
                    ) : (
                      <>
                        <th className="py-3 px-4 text-end">{t.credits}</th>
                        <th className="py-3 px-4 text-end">{t.midterm}</th>
                        <th className="py-3 px-4 text-end">{t.coursework}</th>
                        <th className="py-3 px-4 text-end">{t.finalExam}</th>
                        <th className="py-3 px-4 text-end">{t.totalScore}</th>
                        <th className="py-3 px-4 text-start">{t.letterGrade}</th>
                        <th className="py-3 px-4 text-end">{t.attendance}</th>
                      </>
                    )}
                    <th className="py-3 px-4 text-start">{t.status}</th>
                    <th className="py-3 px-4 text-end">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {enrollments.map((item) => {
                    const cInfo = courseLookup.get(item.courseId);
                    const cTitle =
                      lang === 'ar'
                        ? item.courseTitleAr || item.courseTitle
                        : item.courseTitle;
                    const instName = cInfo
                      ? lang === 'ar'
                        ? cInfo.instructorNameAr || cInfo.instructorName
                        : cInfo.instructorName
                      : '—';

                    return (
                      <tr key={item.id} className="hover:bg-[#F6F7F9]/60 transition-colors">
                        <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#7C1232] whitespace-nowrap">
                          {item.courseCode}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-neutral-900">
                          {cTitle}
                        </td>
                        {activeTab === 'schedule' ? (
                          <>
                            <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                              {cInfo?.schedule || '—'}
                            </td>
                            <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                              {cInfo?.room || '—'}
                            </td>
                            <td className="py-3.5 px-4 text-neutral-700">{instName}</td>
                          </>
                        ) : (
                          <>
                            <td className="py-3.5 px-4 text-end font-mono-tabular">
                              {item.credits}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono-tabular">
                              {item.midtermScore}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono-tabular">
                              {item.courseworkScore}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono-tabular">
                              {item.finalScore}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono-tabular font-semibold">
                              {item.totalScore}
                            </td>
                            <td className="py-3.5 px-4 font-mono-tabular font-bold text-[#7C1232]">
                              {item.letterGrade}
                            </td>
                            <td className="py-3.5 px-4 text-end font-mono-tabular">
                              {item.attendanceRate}%
                            </td>
                          </>
                        )}
                        <td className="py-3.5 px-4 text-xs font-medium whitespace-nowrap">
                          {item.status === 'enrolled'
                            ? t.enrolledLabel
                            : item.status === 'completed'
                            ? t.completedLabel
                            : t.droppedLabel}
                        </td>
                        <td className="py-3.5 px-4 text-end whitespace-nowrap">
                          {item.status === 'enrolled' ? (
                            confirmDropId === item.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busyId === item.id}
                                  onClick={() => void handleDrop(item.id)}
                                  className="px-2.5 py-1 rounded bg-[#7C1232] text-white text-xs font-semibold"
                                >
                                  {t.dropAction}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDropId(null)}
                                  className="px-2.5 py-1 rounded border border-neutral-300 text-xs text-neutral-700"
                                >
                                  {t.cancel}
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDropId(item.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#7C1232]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{t.dropAction}</span>
                              </button>
                            )
                          ) : (
                            <span className="text-xs text-neutral-400">—</span>
                          )}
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

      {/* Course Registration Catalog */}
      {activeTab === 'registration' && (
        <section className="space-y-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F6F7F9] border border-neutral-200 rounded-lg overflow-x-auto">
              {(['all', 'engineering', 'cs', 'management'] as const).map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setDeptFilter(dept)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    deptFilter === dept
                      ? 'bg-[#7C1232] text-white'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {dept === 'all' ? t.filterAll : getDepartmentLabel(dept, lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            {filteredCatalog.length === 0 ? (
              <div className="p-10 text-center text-sm text-neutral-500">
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
                      <th className="py-3 px-4 text-start">{t.instructor}</th>
                      <th className="py-3 px-4 text-start">{t.schedule}</th>
                      <th className="py-3 px-4 text-end">{t.credits}</th>
                      <th className="py-3 px-4 text-end">{t.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {filteredCatalog.map((course) => {
                      const alreadyEnrolled = enrolledCourseIds.has(course.id);
                      const cTitle =
                        lang === 'ar' ? course.titleAr || course.title : course.title;
                      const instName =
                        lang === 'ar'
                          ? course.instructorNameAr || course.instructorName
                          : course.instructorName;

                      return (
                        <tr key={course.id} className="hover:bg-[#F6F7F9]/60">
                          <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#7C1232] whitespace-nowrap">
                            {course.code}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-neutral-900">
                            <div>{cTitle}</div>
                            <div className="text-xs text-neutral-500 mt-0.5">
                              {course.room} · {course.semester}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-neutral-700 whitespace-nowrap">
                            {getDepartmentLabel(course.department, lang)}
                          </td>
                          <td className="py-3.5 px-4 text-neutral-700">{instName}</td>
                          <td className="py-3.5 px-4 text-neutral-600 text-xs whitespace-nowrap">
                            {course.schedule}
                          </td>
                          <td className="py-3.5 px-4 text-end font-mono-tabular">
                            {course.credits}
                          </td>
                          <td className="py-3.5 px-4 text-end whitespace-nowrap">
                            {alreadyEnrolled ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{t.enrolledLabel}</span>
                              </span>
                            ) : course.status === 'closed' ? (
                              <span className="text-xs text-neutral-400">
                                {t.closedLabel}
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={busyId === course.id}
                                onClick={() => void handleEnroll(course)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{t.enrollAction}</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Recent Official Announcements on Student Overview */}
      {activeTab === 'overview' && (
        <AnnouncementsFeed lang={lang} announcements={announcements.slice(0, 3)} />
      )}
    </div>
  );
}
