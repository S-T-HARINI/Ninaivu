import React from 'react';
import { ClipboardList, Home, Settings } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useSettings } from '../../context/SettingsContext';

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useSettings();

  const tabs = [
    { label: t.nav.home, path: ROUTES.HOME, icon: Home },
    { label: t.nav.lists, path: ROUTES.FOLLOW_UP, icon: ClipboardList },
    { label: t.nav.settings, path: ROUTES.SETTINGS, icon: Settings },
  ];

  return (
    <nav
      aria-label="Health worker navigation"
      className="no-print sticky bottom-0 z-20 bg-white border-t border-[#D6CFC2] grid grid-cols-3"
    >
      {tabs.map((tab) => {
        const active = location.pathname === tab.path;
        const Icon = tab.icon;
        return (
          <button
            key={tab.path}
            type="button"
            onClick={() => navigate(tab.path)}
            className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
              active
                ? 'text-[#1C2433] bg-[#D8E5F5]/45 font-bold'
                : 'text-[#1C2433]/65 hover:bg-[#F8F4EA]'
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
