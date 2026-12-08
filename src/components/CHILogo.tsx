import { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface CHILogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CHILogoProps['size']>, string> = {
  xs: 'w-8 h-8',
  sm: 'w-10 h-10',
  md: 'w-12 h-12',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

export function CHILogo({ size = 'md', className = '' }: CHILogoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full bg-white border border-neutral-200 overflow-hidden shrink-0 flex items-center justify-center ${className}`}
    >
      {!failed ? (
        <img
          src="/assets/aistudio/Screenshot_20261208-194957_2_1c9927f4.jpg"
          alt="Cairo Higher Institute Official Seal (CHI)"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-[#7C1232] text-white">
          <GraduationCap className="w-1/2 h-1/2" />
        </div>
      )}
    </div>
  );
}
