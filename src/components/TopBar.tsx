import { Globe, Menu } from 'lucide-react';
import { CHILogo } from './CHILogo';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language, UserRole } from '../types/portal';

interface TopBarProps {
  lang: Language;
  onToggleLang: () => void;
  activeViewRole: UserRole;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  lang,
  onToggleLang,
  activeViewRole,
  onOpenMobileMenu,
}: TopBarProps) {
  const t = TRANSLATIONS[lang];

  const portalSubtitle =
    activeViewRole === 'student'
      ? t.studentPortalTitle
      : activeViewRole === 'instructor'
      ? t.instructorPortalTitle
      : t.adminPortalTitle;

  return (
    <header className="bg-white border-b border-neutral-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 min-w-0">
          <CHILogo size="sm" className="lg:hidden" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-neutral-500 truncate">
              <span className="font-semibold text-[#7C1232] whitespace-nowrap">
                {t.instituteName}
              </span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{portalSubtitle}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleLang}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-neutral-200 bg-[#F6F7F9] hover:bg-neutral-200/70 text-xs font-semibold text-neutral-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="w-3.5 h-3.5 text-[#7C1232]" />
          <span>{t.switchLang}</span>
        </button>
      </div>
    </header>
  );
}
