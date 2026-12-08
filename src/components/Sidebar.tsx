import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  PlusSquare,
  User,
  Users,
  X,
} from 'lucide-react';
import { CHILogo } from './CHILogo';
import { getDepartmentLabel, getRoleLabel, TRANSLATIONS } from '../i18n/translations';
import type { Language, UserProfile, UserRole } from '../types/portal';

export type PortalTab =
  | 'overview'
  | 'registration'
  | 'schedule'
  | 'grades'
  | 'courses'
  | 'roster'
  | 'directory'
  | 'enrollments'
  | 'announcements'
  | 'profile';

interface SidebarProps {
  lang: Language;
  profile: UserProfile;
  activeViewRole: UserRole;
  onChangeViewRole: (role: UserRole) => void;
  activeTab: PortalTab;
  onSelectTab: (tab: PortalTab) => void;
  onSignOut: () => Promise<void>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  lang,
  profile,
  activeViewRole,
  onChangeViewRole,
  activeTab,
  onSelectTab,
  onSignOut,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const t = TRANSLATIONS[lang];

  const navItems: Array<{ id: PortalTab; label: string; icon: typeof LayoutDashboard }> =
    activeViewRole === 'student'
      ? [
          { id: 'overview', label: t.navDashboard, icon: LayoutDashboard },
          { id: 'registration', label: t.navRegistration, icon: PlusSquare },
          { id: 'schedule', label: t.navSchedule, icon: Calendar },
          { id: 'grades', label: t.navGrades, icon: Award },
          { id: 'announcements', label: t.navAnnouncements, icon: Bell },
          { id: 'profile', label: t.navProfile, icon: User },
        ]
      : activeViewRole === 'instructor'
      ? [
          { id: 'overview', label: t.navDashboard, icon: LayoutDashboard },
          { id: 'courses', label: t.navCourses, icon: BookOpen },
          { id: 'roster', label: t.navRoster, icon: ClipboardCheck },
          { id: 'announcements', label: t.navAnnouncements, icon: Bell },
          { id: 'profile', label: t.navProfile, icon: User },
        ]
      : [
          { id: 'overview', label: t.navDashboard, icon: LayoutDashboard },
          { id: 'courses', label: t.navCourses, icon: BookOpen },
          { id: 'directory', label: t.navDirectory, icon: Users },
          { id: 'enrollments', label: t.navEnrollments, icon: ClipboardCheck },
          { id: 'announcements', label: t.navAnnouncements, icon: Bell },
          { id: 'profile', label: t.navProfile, icon: User },
        ];

  const displayName =
    lang === 'ar' ? profile.fullNameAr || profile.fullName : profile.fullName;

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-e border-neutral-200 w-[264px]">
      {/* Official CHI Logo & Institute Brand Lockup in Sidebar */}
      <div className="px-5 py-5 border-b border-neutral-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CHILogo size="md" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#7C1232] tracking-wide truncate">
              {t.shortName} · {t.appName}
            </p>
            <p className="text-xs font-medium text-neutral-600 truncate">
              {t.instituteNameEn}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-neutral-500 hover:bg-neutral-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Admin Portal View Switcher */}
      {profile.role === 'admin' && (
        <div className="px-4 pt-4 pb-2">
          <p className="text-[11px] font-semibold text-neutral-500 mb-2 px-1">
            {t.workspaceViewLabel}
          </p>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F6F7F9] border border-neutral-200">
            {(['admin', 'instructor', 'student'] as UserRole[]).map((roleOption) => (
              <button
                key={roleOption}
                type="button"
                onClick={() => {
                  onChangeViewRole(roleOption);
                  onSelectTab('overview');
                  onCloseMobile();
                }}
                className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                  activeViewRole === roleOption
                    ? 'bg-[#7C1232] text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {roleOption === 'admin'
                  ? lang === 'ar'
                    ? 'إدارة'
                    : 'Admin'
                  : roleOption === 'instructor'
                  ? lang === 'ar'
                    ? 'تدريس'
                    : 'Faculty'
                  : lang === 'ar'
                  ? 'طالب'
                  : 'Student'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-start ${
                isActive
                  ? 'bg-[#FDF2F4] text-[#7C1232] font-semibold'
                  : 'text-neutral-700 hover:bg-[#F6F7F9] hover:text-neutral-900'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#7C1232]' : 'text-neutral-500'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active User Summary & Sign Out */}
      <div className="p-4 border-t border-neutral-200 bg-[#F6F7F9]/60">
        <div className="mb-3">
          <p className="text-sm font-semibold text-neutral-900 truncate">{displayName}</p>
          <p className="text-xs text-neutral-500 mt-0.5 truncate">
            {getRoleLabel(profile.role, lang)} · {getDepartmentLabel(profile.department, lang)}
          </p>
          <p className="text-xs font-mono-tabular text-[#7C1232] mt-0.5">
            {profile.academicId}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-700 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 text-[#7C1232]" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-neutral-900/40"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
