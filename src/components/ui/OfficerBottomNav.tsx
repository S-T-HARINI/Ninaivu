import React from 'react';
import { ClipboardList, Home, Users } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

export const OfficerBottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    {
      label: 'Home',
      path: ROUTES.OFFICER_HOME,
      icon: Home,
      isActive: location.pathname === ROUTES.OFFICER_HOME,
    },
    {
      label: 'Workers',
      path: ROUTES.OFFICER_WORKERS,
      icon: Users,
      isActive: location.pathname.startsWith(ROUTES.OFFICER_WORKERS),
    },
    {
      label: 'Records',
      path: ROUTES.OFFICER_RECORDS,
      icon: ClipboardList,
      isActive: location.pathname.startsWith(ROUTES.OFFICER_RECORDS),
    },
  ];

  return (
    <nav
      aria-label="PHC Medical Officer navigation"
      className="no-print sticky bottom-0 z-20 bg-white border-t border-[#D6CFC2] grid grid-cols-3"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.path}
            type="button"
            onClick={() => navigate(tab.path)}
            className={`min-h-[54px] flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
              tab.isActive
                ? 'text-[#1C2433] bg-[#D8E5F5]/55 font-bold'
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
