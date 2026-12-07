import React from 'react';
import { RefreshCw } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { useSettings } from '../../context/SettingsContext';
import { useScreening } from '../../context/ScreeningContext';

interface WorkerShellProps {
  title?: string;
  subtitle?: string;
  headerBg?: 'white' | 'lavender' | 'blue';
  showBottomNav?: boolean;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

export const WorkerShell: React.FC<WorkerShellProps> = ({
  title,
  subtitle,
  headerBg = 'white',
  showBottomNav = true,
  rightSlot,
  children,
}) => {
  const { swUpdateAvailable, applySwUpdate } = useSettings();
  const { isScreeningActive } = useScreening();

  const headerClass =
    headerBg === 'lavender'
      ? 'bg-[#E8DCEE] border-b border-[#D6CFC2]'
      : headerBg === 'blue'
        ? 'bg-[#D8E5F5]/65 border-b border-[#D6CFC2]'
        : 'bg-white border-b border-[#D6CFC2]';

  return (
    <div className="min-h-screen bg-[#F8F4EA] flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-white shadow-sm flex flex-col worker-text-scale">
        {swUpdateAvailable && !isScreeningActive && (
          <div className="no-print bg-[#1C2433] text-[#F8F4EA] px-4 py-2 text-xs flex items-center justify-between gap-2">
            <span>New app update ready.</span>
            <button
              type="button"
              onClick={() => void applySwUpdate()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#D49B2A] text-[#1C2433] font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Update
            </button>
          </div>
        )}

        {(title || rightSlot) && (
          <header className={`px-4 py-3.5 flex items-center justify-between gap-3 ${headerClass}`}>
            <div>
              {title && <h1 className="text-xl font-bold text-[#1C2433] leading-tight">{title}</h1>}
              {subtitle && <p className="text-xs text-[#1C2433]/75 mt-0.5">{subtitle}</p>}
            </div>
            {rightSlot}
          </header>
        )}

        <main className="flex-1 px-4 py-4 flex flex-col gap-4 overflow-y-auto">{children}</main>

        {showBottomNav && <BottomNav />}
      </div>
    </div>
  );
};
