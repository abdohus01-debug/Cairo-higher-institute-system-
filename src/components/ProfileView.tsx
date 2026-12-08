import { FormEvent, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { getDepartmentLabel, getRoleLabel, TRANSLATIONS } from '../i18n/translations';
import { updateOwnUserProfile } from '../lib/portalService';
import type { Department, Language, UserProfile } from '../types/portal';

interface ProfileViewProps {
  lang: Language;
  profile: UserProfile;
  onProfileUpdated: (updated: UserProfile) => void;
}

export function ProfileView({ lang, profile, onProfileUpdated }: ProfileViewProps) {
  const t = TRANSLATIONS[lang];
  const [fullName, setFullName] = useState(profile.fullName);
  const [fullNameAr, setFullNameAr] = useState(profile.fullNameAr);
  const [department, setDepartment] = useState<Department>(profile.department);
  const [academicYear, setAcademicYear] = useState<number>(profile.academicYear);
  const [phone, setPhone] = useState(profile.phone);
  const [nationalId, setNationalId] = useState(profile.nationalId);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setErrorMsg(null);

    try {
      await updateOwnUserProfile(profile.uid, {
        fullName,
        fullNameAr,
        department,
        academicYear,
        phone,
        nationalId,
        role: profile.role,
      });

      onProfileUpdated({
        ...profile,
        fullName: fullName.trim(),
        fullNameAr: fullNameAr.trim() || fullName.trim(),
        department,
        academicYear: profile.role === 'student' ? academicYear : 0,
        phone: phone.trim(),
        nationalId: nationalId.trim(),
      });
      setSavedMsg(t.profileUpdated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-6 sm:p-8 max-w-3xl">
      <div className="pb-5 mb-6 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-neutral-900">{t.navProfile}</h2>
          <p className="text-sm text-neutral-500 mt-1">
            {getRoleLabel(profile.role, lang)} · {getDepartmentLabel(profile.department, lang)} ·{' '}
            <span className="font-mono-tabular text-[#7C1232]">{profile.academicId}</span>
          </p>
        </div>
        <span className="text-xs font-mono-tabular text-neutral-500">{profile.email}</span>
      </div>

      {savedMsg && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="mb-5 px-4 py-3 rounded-lg bg-[#FDF2F4] border border-[#7C1232]/25 text-[#7C1232] text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t.fullNameEnLabel}
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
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
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t.departmentLabel}
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as Department)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
            >
              <option value="engineering">{t.engineeringDept}</option>
              <option value="cs">{t.csDept}</option>
              <option value="management">{t.managementDept}</option>
            </select>
          </div>

          {profile.role === 'student' && (
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                {t.academicYearLabel}
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
              >
                <option value={1}>{t.yearPrefix} 1</option>
                <option value={2}>{t.yearPrefix} 2</option>
                <option value={3}>{t.yearPrefix} 3</option>
                <option value={4}>{t.yearPrefix} 4</option>
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              {t.phoneLabel}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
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
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#7C1232]/25 focus:border-[#7C1232]"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7C1232] hover:bg-[#5F0C25] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>{t.saveProfile}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
