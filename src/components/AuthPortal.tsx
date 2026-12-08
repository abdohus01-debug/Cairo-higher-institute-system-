import { FormEvent, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import { Globe, LogIn, UserPlus, AlertCircle, BookOpen, ShieldCheck, Users } from 'lucide-react';
import { CHILogo } from './CHILogo';
import { TRANSLATIONS } from '../i18n/translations';
import type { Department, Language, UserRole } from '../types/portal';

interface AuthPortalProps {
  lang: Language;
  onToggleLang: () => void;
  pendingAuthUser: FirebaseUser | null;
  authLoading: boolean;
  authError: string | null;
  onGoogleLogin: () => Promise<void>;
  onCompleteRegistration: (data: {
    fullName: string;
    fullNameAr: string;
    academicId: string;
    role: UserRole;
    department: Department;
    academicYear: number;
    phone: string;
    nationalId: string;
  }) => Promise<void>;
  onCancelPendingAuth: () => Promise<void>;
}

export function AuthPortal({
  lang,
  onToggleLang,
  pendingAuthUser,
  authLoading,
  authError,
  onGoogleLogin,
  onCompleteRegistration,
  onCancelPendingAuth,
}: AuthPortalProps) {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<'login' | 'register'>(pendingAuthUser ? 'register' : 'login');

  const isBootstrappedAdmin =
    pendingAuthUser?.email?.toLowerCase() === 'hggh87t@gmail.com';

  const [fullName, setFullName] = useState(pendingAuthUser?.displayName || '');
  const [fullNameAr, setFullNameAr] = useState('');
  const [academicId, setAcademicId] = useState(
    `CHI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [role, setRole] = useState<UserRole>(isBootstrappedAdmin ? 'admin' : 'student');
  const [department, setDepartment] = useState<Department>('cs');
  const [academicYear, setAcademicYear] = useState<number>(1);
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const activeMode = pendingAuthUser ? 'register' : mode;

  async function handleRegistrationSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);

    const trimmedName = (fullName || pendingAuthUser?.displayName || '').trim();
    if (trimmedName.length < 2) {
      setLocalError(
        lang === 'ar'
          ? 'يرجى إدخال الاسم الكامل (حرفان على الأقل).'
          : 'Please enter your full name (at least 2 characters).'
      );
      return;
    }

    if (academicId.trim().length < 2) {
      setLocalError(
        lang === 'ar'
          ? 'يرجى إدخال الرقم الجامعي أو الوظيفي.'
          : 'Please enter a valid Academic ID.'
      );
      return;
    }

    await onCompleteRegistration({
      fullName: trimmedName,
      fullNameAr: fullNameAr.trim() || trimmedName,
      academicId: academicId.trim(),
      role: isBootstrappedAdmin && role === 'admin' ? 'admin' : role === 'admin' ? 'student' : role,
      department,
      academicYear,
      phone: phone.trim(),
      nationalId: nationalId.trim(),
    });
  }

  const displayedError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F6F7F9] flex flex-col lg:flex-row items-stretch">
      {/* Left Institutional Maroon Column */}
      <aside className="lg:w-[46%] bg-[#7C1232] text-white px-8 py-10 lg:px-14 lg:py-14 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-4">
          <CHILogo size="lg" className="border-2 border-white/25" />
          <div>
            <p className="text-xs font-medium text-white/80 tracking-wide">
              {t.shortName} · {t.appName}
            </p>
            <h2 className="text-lg font-bold leading-snug text-white">
              {t.instituteNameEn}
            </h2>
            <p className="text-sm text-white/90 font-medium mt-0.5" dir="rtl">
              {t.instituteNameAr}
            </p>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-xl">
          <p className="text-xs font-semibold text-[#FDBA74] mb-3 tracking-wide">
            {t.instituteNameEn} · {t.shortName}
          </p>
          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
            {t.mainHeading}
          </h1>
          <p className="text-lg text-white/90 mt-4 font-normal leading-relaxed">
            {t.subtitle}
          </p>

          <div className="mt-10 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2 text-[#FDBA74] text-sm font-semibold mb-1.5">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{t.engineeringDept}</span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                {lang === 'ar'
                  ? 'الأقسام الهندسية والمقررات التطبيقية'
                  : 'Applied engineering & laboratory tracks'}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#FDBA74] text-sm font-semibold mb-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t.csDept}</span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                {lang === 'ar'
                  ? 'البرمجيات والأنظمة وعلوم البيانات'
                  : 'Software systems & computing sciences'}
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-[#FDBA74] text-sm font-semibold mb-1.5">
                <Users className="w-4 h-4 shrink-0" />
                <span>{t.managementDept}</span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">
                {lang === 'ar'
                  ? 'إدارة الأعمال ونظم المعلومات الإدارية'
                  : 'Business administration & information systems'}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-white/75 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/15">
          <span>{t.officialPortalFooter}</span>
          <span className="font-mono-tabular">CHI · 2026</span>
        </div>
      </aside>

      {/* Right Authentication / Registration Canvas */}
      <main className="flex-1 bg-white flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CHILogo size="sm" />
            <span className="text-sm font-semibold text-neutral-900 whitespace-nowrap shrink-0">
              {t.appName}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-neutral-200 bg-[#F6F7F9] hover:bg-neutral-200/70 text-xs font-semibold text-neutral-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#7C1232]" />
            <span>{t.switchLang}</span>
          </button>
        </div>

        <div className="w-full max-w-lg mx-auto my-8">
          {/* Official CHI Logo Lockup on Login & Registration Pages */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-neutral-200">
            <CHILogo size="lg" />
            <div>
              <h2 className="text-xl font-bold text-neutral-900 leading-snug">
                {pendingAuthUser
                  ? t.completeProfileHeading
                  : activeMode === 'login'
                  ? t.loginTab
                  : t.registerTab}
              </h2>
              <p className="text-sm text-neutral-600 mt-0.5">
                {t.instituteName}
              </p>
            </div>
          </div>

          {!pendingAuthUser && (
            <div className="flex items-center gap-1 p-1 bg-[#F6F7F9] border border-neutral-200 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setMode('login');
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeMode === 'login'
                    ? 'bg-white text-[#7C1232] shadow-xs border border-neutral-200'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>{t.loginTab}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setMode('register');
                }}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeMode === 'register'
                    ? 'bg-white text-[#7C1232] shadow-xs border border-neutral-200'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>{t.registerTab}</span>
              </button>
            </div>
          )}

          {displayedError && (
            <div className="mb-5 p-3.5 rounded-lg bg-[#FDF2F4] border border-[#7C1232]/25 text-sm text-[#7C1232] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayedError}</span>
            </div>
          )}

          {activeMode === 'login' && !pendingAuthUser ? (
            <div className="space-y-6">
              <p className="text-sm text-neutral-600 leading-relaxed">
                {t.loginLead}
              </p>

              <div className="p-5 rounded-xl bg-[#F6F7F9] border border-neutral-200 space-y-4">
                <div className="flex items-center justify-between text-xs text-neutral-600">
                  <span>{t.studentRole} · {t.instructorRole} · {t.adminRole}</span>
                  <span className="font-mono-tabular text-[#7C1232] font-semibold">CHI SSO</span>
                </div>

                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void onGoogleLogin()}
                  className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{authLoading ? t.signingIn : t.signInWithGoogle}</span>
                </button>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-neutral-500">
                <span>
                  {lang === 'ar' ? 'طالب أو عضو هيئة تدريس جديد؟' : 'New student or faculty member?'}
                </span>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-semibold text-[#E67E00] hover:underline whitespace-nowrap shrink-0"
                >
                  {t.registerTab}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegistrationSubmit} className="space-y-4">
              <p className="text-sm text-neutral-600 leading-relaxed">
                {pendingAuthUser ? t.completeProfileSub : t.registerLead}
              </p>

              {pendingAuthUser?.email && (
                <div className="px-3.5 py-2.5 rounded-lg bg-[#F6F7F9] border border-neutral-200 text-xs text-neutral-700 flex items-center justify-between gap-2">
                  <span className="font-medium">{t.emailLabel}</span>
                  <span className="font-mono-tabular text-neutral-900 truncate">
                    {pendingAuthUser.email}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {t.fullNameEnLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ahmed Hassan"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {t.fullNameArLabel}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={fullNameAr}
                    onChange={(e) => setFullNameAr(e.target.value)}
                    placeholder="مثال: أحمد حسن"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {t.roleLabel}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                  >
                    <option value="student">{t.studentRole}</option>
                    <option value="instructor">{t.instructorRole}</option>
                    {isBootstrappedAdmin && <option value="admin">{t.adminRole}</option>}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {t.departmentLabel}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as Department)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                  >
                    <option value="engineering">{t.engineeringDept}</option>
                    <option value="cs">{t.csDept}</option>
                    <option value="management">{t.managementDept}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                    {t.academicIdLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={academicId}
                    onChange={(e) => setAcademicId(e.target.value)}
                    placeholder="CHI-2026-1042"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm font-mono-tabular text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                  />
                </div>

                {role === 'student' ? (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      {t.academicYearLabel}
                    </label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                    >
                      <option value={1}>{t.yearPrefix} 1</option>
                      <option value={2}>{t.yearPrefix} 2</option>
                      <option value={3}>{t.yearPrefix} 3</option>
                      <option value={4}>{t.yearPrefix} 4</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      {t.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+20 10..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm font-mono-tabular text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                    />
                  </div>
                )}
              </div>

              {role === 'student' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      {t.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+20 10..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm font-mono-tabular text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      {t.nationalIdLabel}
                    </label>
                    <input
                      type="text"
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      placeholder="14 digits"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 bg-white text-sm font-mono-tabular text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={authLoading}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>
                    {authLoading
                      ? t.signingIn
                      : pendingAuthUser
                      ? t.saveRegistration
                      : t.completeRegWithGoogle}
                  </span>
                </button>
                {pendingAuthUser && (
                  <button
                    type="button"
                    onClick={() => void onCancelPendingAuth()}
                    className="px-4 py-3 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-medium text-neutral-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.cancel}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        <div className="text-xs text-neutral-400 text-center">
          {t.instituteNameEn} · {t.instituteNameAr}
        </div>
      </main>
    </div>
  );
}
