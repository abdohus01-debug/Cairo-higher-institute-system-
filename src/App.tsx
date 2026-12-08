import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  adminUpdateMemberRole,
  checkCatalogSeeded,
  createAnnouncement,
  CreateAnnouncementInput,
  createCourse,
  createUserProfile,
  deleteAnnouncement,
  deleteCourse,
  dropEnrollment,
  enrollInCourse,
  fetchUserProfile,
  listAllEnrollmentsAdmin,
  listAllUsersAdmin,
  listAnnouncements,
  listCourses,
  listInstructorEnrollments,
  listStudentEnrollments,
  SaveCourseInput,
  seedInitialCatalog,
  updateCourse,
  updateEnrollmentGrade,
} from './lib/portalService';
import { AuthPortal } from './components/AuthPortal';
import { CHILogo } from './components/CHILogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortalTab, Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { InstructorDashboard } from './components/dashboards/InstructorDashboard';
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { TRANSLATIONS } from './i18n/translations';
import type {
  Announcement,
  Course,
  CourseStatus,
  Department,
  Enrollment,
  Language,
  UserProfile,
  UserRole,
} from './types/portal';

interface RegistrationDraft {
  fullName: string;
  fullNameAr: string;
  academicId: string;
  role: UserRole;
  department: Department;
  academicYear: number;
  phone: string;
  nationalId: string;
}

function PortalApp() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('chi_portal_lang');
    return saved === 'ar' ? 'ar' : 'en';
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [activeViewRole, setActiveViewRole] = useState<UserRole>('student');
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [catalogSeeded, setCatalogSeeded] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem('chi_portal_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? `${t.appName} — ${t.instituteNameAr}`
        : `${t.appName} — ${t.instituteNameEn}`;
  }, [lang, t]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  }, []);

  const loadWorkspaceData = useCallback(async (activeProfile: UserProfile) => {
    setDataLoading(true);
    try {
      const [loadedCourses, loadedNotices] = await Promise.all([
        listCourses(),
        listAnnouncements(),
      ]);
      setCourses(loadedCourses);
      setAnnouncements(loadedNotices);

      if (activeProfile.role === 'admin') {
        const [usersList, allEnrolls, seeded] = await Promise.all([
          listAllUsersAdmin(),
          listAllEnrollmentsAdmin(),
          checkCatalogSeeded(),
        ]);
        setAllUsers(usersList);
        setEnrollments(allEnrolls);
        setCatalogSeeded(seeded);
      } else if (activeProfile.role === 'instructor') {
        const instEnrolls = await listInstructorEnrollments(activeProfile.uid);
        setEnrollments(instEnrolls);
      } else {
        const studEnrolls = await listStudentEnrollments(activeProfile.uid);
        setEnrollments(studEnrolls);
      }
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError(null);

      if (!user) {
        setProfile(null);
        setCourses([]);
        setEnrollments([]);
        setAnnouncements([]);
        setAllUsers([]);
        setAuthReady(true);
        return;
      }

      try {
        const existingProfile = await fetchUserProfile(user.uid);
        if (existingProfile) {
          setProfile(existingProfile);
          setActiveViewRole(existingProfile.role);
          setActiveTab('overview');
          await loadWorkspaceData(existingProfile);
        } else {
          setProfile(null);
        }
      } catch (err) {
        setAuthError(
          err instanceof Error ? err.message : 'Failed to load CHI academic profile.'
        );
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [loadWorkspaceData]);

  async function handleGoogleLogin() {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google authentication failed.'
      );
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleCompleteRegistration(draft: RegistrationDraft) {
    setAuthLoading(true);
    setAuthError(null);
    try {
      let currentUser = auth.currentUser;
      if (!currentUser) {
        const cred = await signInWithPopup(auth, googleProvider);
        currentUser = cred.user;
      }

      const existing = await fetchUserProfile(currentUser.uid);
      if (existing) {
        setProfile(existing);
        setActiveViewRole(existing.role);
        setActiveTab('overview');
        await loadWorkspaceData(existing);
        return;
      }

      const isOwnerAdmin =
        currentUser.email?.toLowerCase() === 'hggh87t@gmail.com' &&
        draft.role === 'admin';
      const safeRole: UserRole = isOwnerAdmin
        ? 'admin'
        : draft.role === 'instructor'
        ? 'instructor'
        : 'student';

      const created = await createUserProfile({
        uid: currentUser.uid,
        fullName: draft.fullName,
        fullNameAr: draft.fullNameAr,
        email: currentUser.email || '',
        phone: draft.phone,
        nationalId: draft.nationalId,
        academicId: draft.academicId,
        role: safeRole,
        department: draft.department,
        academicYear: draft.academicYear,
      });

      setProfile(created);
      setActiveViewRole(created.role);
      setActiveTab('overview');
      await loadWorkspaceData(created);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Registration failed. Please retry.'
      );
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setProfile(null);
    setFirebaseUser(null);
    setActiveTab('overview');
  }

  async function handleEnrollCourse(course: Course) {
    if (!profile) return;
    const newEnrollment = await enrollInCourse(profile, course);
    setEnrollments((prev) => [newEnrollment, ...prev]);
  }

  async function handleDropEnrollment(enrollmentId: string) {
    await dropEnrollment(enrollmentId);
    setEnrollments((prev) =>
      prev.map((e) =>
        e.id === enrollmentId ? { ...e, status: 'dropped', letterGrade: 'W' } : e
      )
    );
  }

  async function handleCreateCourse(input: SaveCourseInput) {
    const created = await createCourse(input);
    setCourses((prev) =>
      [...prev, created].sort((a, b) => a.code.localeCompare(b.code))
    );
  }

  async function handleUpdateCourseStatus(courseId: string, status: CourseStatus) {
    if (!profile) return;
    await updateCourse(courseId, { status }, profile.role === 'admin');
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, status } : c))
    );
  }

  async function handleDeleteCourse(courseId: string) {
    await deleteCourse(courseId);
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
  }

  async function handleSaveGrade(
    enrollmentId: string,
    midterm: number,
    coursework: number,
    finalScore: number,
    attendance: number,
    finalizeGrade: boolean
  ) {
    const result = await updateEnrollmentGrade(
      enrollmentId,
      midterm,
      coursework,
      finalScore,
      attendance,
      finalizeGrade
    );
    setEnrollments((prev) =>
      prev.map((e) =>
        e.id === enrollmentId
          ? {
              ...e,
              midtermScore: midterm,
              courseworkScore: coursework,
              finalScore,
              attendanceRate: attendance,
              totalScore: result.totalScore,
              letterGrade: result.letterGrade as Enrollment['letterGrade'],
              status: result.status,
            }
          : e
      )
    );
  }

  async function handleAdminUpdateMember(
    uid: string,
    role: UserRole,
    department: Department,
    academicYear: number
  ) {
    await adminUpdateMemberRole(uid, role, department, academicYear);
    setAllUsers((prev) =>
      prev.map((u) =>
        u.uid === uid
          ? {
              ...u,
              role,
              department,
              academicYear: role === 'student' ? academicYear || 1 : 0,
            }
          : u
      )
    );
  }

  async function handleCreateAnnouncement(input: CreateAnnouncementInput) {
    const created = await createAnnouncement(input);
    setAnnouncements((prev) => [created, ...prev]);
  }

  async function handleDeleteAnnouncement(id: string) {
    await deleteAnnouncement(id);
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }

  async function handleSeedCatalog() {
    if (!profile) return;
    await seedInitialCatalog(profile);
    setCatalogSeeded(true);
    await loadWorkspaceData(profile);
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F6F7F9] flex flex-col items-center justify-center p-6 gap-4">
        <CHILogo size="lg" />
        <p className="text-sm font-semibold text-neutral-700">{t.loadingPortal}</p>
      </div>
    );
  }

  if (!firebaseUser || !profile) {
    return (
      <AuthPortal
        lang={lang}
        onToggleLang={toggleLanguage}
        pendingAuthUser={firebaseUser}
        authLoading={authLoading}
        authError={authError}
        onGoogleLogin={handleGoogleLogin}
        onCompleteRegistration={handleCompleteRegistration}
        onCancelPendingAuth={handleSignOut}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex">
      <Sidebar
        lang={lang}
        profile={profile}
        activeViewRole={activeViewRole}
        onChangeViewRole={setActiveViewRole}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          lang={lang}
          onToggleLang={toggleLanguage}
          activeViewRole={activeViewRole}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-[1240px] w-full mx-auto">
          {dataLoading ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-500">
              {t.loadingPortal}
            </div>
          ) : activeViewRole === 'admin' && profile.role === 'admin' ? (
            <AdminDashboard
              lang={lang}
              profile={profile}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              users={allUsers}
              courses={courses}
              enrollments={enrollments}
              announcements={announcements}
              catalogSeeded={catalogSeeded}
              onSeedCatalog={handleSeedCatalog}
              onCreateCourse={handleCreateCourse}
              onUpdateCourseStatus={handleUpdateCourseStatus}
              onDeleteCourse={handleDeleteCourse}
              onAdminUpdateMember={handleAdminUpdateMember}
              onCreateAnnouncement={handleCreateAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onProfileUpdated={setProfile}
            />
          ) : activeViewRole === 'instructor' ? (
            <InstructorDashboard
              lang={lang}
              profile={profile}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              courses={courses}
              enrollments={enrollments}
              announcements={announcements}
              onCreateCourse={handleCreateCourse}
              onSaveGrade={handleSaveGrade}
              onCreateAnnouncement={handleCreateAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onProfileUpdated={setProfile}
            />
          ) : (
            <StudentDashboard
              lang={lang}
              profile={profile}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              courses={courses}
              enrollments={enrollments}
              announcements={announcements}
              onEnrollCourse={handleEnrollCourse}
              onDropEnrollment={handleDropEnrollment}
              onProfileUpdated={setProfile}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalApp />
    </ErrorBoundary>
  );
}
