import { useState } from 'react';
import { Pin, Trash2 } from 'lucide-react';
import { getCategoryLabel, getDepartmentLabel, TRANSLATIONS } from '../i18n/translations';
import type { Announcement, Department, Language } from '../types/portal';

interface AnnouncementsFeedProps {
  lang: Language;
  announcements: Announcement[];
  canDelete?: (item: Announcement) => boolean;
  onDelete?: (id: string) => Promise<void>;
}

export function AnnouncementsFeed({
  lang,
  announcements,
  canDelete,
  onDelete,
}: AnnouncementsFeedProps) {
  const t = TRANSLATIONS[lang];
  const [deptFilter, setDeptFilter] = useState<'all' | Department>('all');

  const filtered = announcements
    .filter((a) => deptFilter === 'all' || a.department === 'all' || a.department === deptFilter)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-neutral-900">{t.navAnnouncements}</h2>

        <div className="flex items-center gap-1 p-1 bg-white border border-neutral-200 rounded-lg">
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

      {filtered.length === 0 ? (
        <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center text-sm text-neutral-500">
          {t.noAnnouncementsEmpty}
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-200">
          {filtered.map((item) => {
            const title = lang === 'ar' ? item.titleAr || item.title : item.title;
            const body = lang === 'ar' ? item.bodyAr || item.body : item.body;
            const author =
              lang === 'ar' ? item.authorNameAr || item.authorName : item.authorName;

            return (
              <article key={item.id} className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 mb-1.5">
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#E67E00]">
                          <Pin className="w-3 h-3" />
                          <span>{t.pinnedLabel}</span>
                          <span aria-hidden="true">·</span>
                        </span>
                      )}
                      <span className="font-semibold text-[#7C1232]">
                        {getCategoryLabel(item.category, lang)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getDepartmentLabel(item.department, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{author}</span>
                    </div>

                    <h3 className="text-base font-bold text-neutral-900 leading-snug">
                      {title}
                    </h3>
                    <p className="text-sm text-neutral-700 mt-2 leading-relaxed whitespace-pre-line">
                      {body}
                    </p>
                  </div>

                  {canDelete && canDelete(item) && onDelete && (
                    <button
                      type="button"
                      onClick={() => void onDelete(item.id)}
                      aria-label={t.deleteCourse}
                      className="p-2 rounded-lg text-neutral-400 hover:text-[#7C1232] hover:bg-[#FDF2F4] transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
