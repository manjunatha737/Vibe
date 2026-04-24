import React from 'react';
import { useNavigate } from 'react-router-dom';

interface TopBarProps {
  title?: string;
  showBack?: boolean;
  showLogo?: boolean;
  rightElement?: React.ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({ title, showBack, showLogo, rightElement }) => {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-md border-b border-gray-800/50">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        <div className="flex items-center gap-3 flex-1">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="text-gray-400 hover:text-white -ml-1 p-1 rounded-full hover:bg-gray-800 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          {showLogo && (
            <span
              className="text-2xl font-extrabold tracking-tight"
              style={{ background: 'linear-gradient(135deg, #7C3AED, #EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              Vibe
            </span>
          )}
          {title && <h1 className="text-lg font-semibold">{title}</h1>}
        </div>
        {rightElement && <div className="flex items-center gap-2">{rightElement}</div>}
      </div>
    </header>
  );
};
