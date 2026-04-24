import React from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showOnline?: boolean;
  isOnline?: boolean;
  className?: string;
  hasStory?: boolean;
  hasUnviewedStory?: boolean;
  onClick?: () => void;
}

const sizeMap = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

const ringMap = {
  xs: 'p-0.5',
  sm: 'p-0.5',
  md: 'p-0.5',
  lg: 'p-[3px]',
  xl: 'p-[3px]',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  showOnline = false,
  isOnline = false,
  className = '',
  hasStory = false,
  hasUnviewedStory = false,
  onClick,
}) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const ringClass = hasStory
    ? hasUnviewedStory
      ? 'bg-vibe-gradient'
      : 'bg-gray-500'
    : '';

  return (
    <div
      className={`relative inline-flex flex-shrink-0 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {hasStory ? (
        <div className={`rounded-full ${ringClass} ${ringMap[size]}`}>
          <div className="rounded-full bg-gray-900 p-[2px]">
            <div className={`${sizeMap[size]} rounded-full overflow-hidden bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center flex-shrink-0`}>
              {src ? (
                <img src={src} alt={name} className="w-full h-full object-cover" />
              ) : (
                <span className="font-semibold text-white">{initials}</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className={`${sizeMap[size]} rounded-full overflow-hidden bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center flex-shrink-0`}>
          {src ? (
            <img src={src} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span className="font-semibold text-white">{initials}</span>
          )}
        </div>
      )}

      {showOnline && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full border-2 border-gray-900 ${
            isOnline ? 'bg-green-400' : 'bg-gray-500'
          } ${size === 'xs' || size === 'sm' ? 'w-2 h-2' : 'w-3 h-3'}`}
        />
      )}
    </div>
  );
};
