import React from 'react';
import {
  Activity,
  BookmarkCheck,
  BookOpen,
  Coffee,
  Compass,
  Droplets,
  GraduationCap,
  Heart,
  Home,
  Landmark,
  Moon,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Users,
  Utensils,
} from 'lucide-react';

export const DUA_ICON_OPTIONS: { key: string; label: string }[] = [
  { key: 'sunrise', label: 'Sunrise (Morning)' },
  { key: 'sunset', label: 'Sunset (Evening)' },
  { key: 'moon', label: 'Moon (Sleeping)' },
  { key: 'sun', label: 'Sun (Waking Up)' },
  { key: 'utensils', label: 'Utensils (Eating & Drinking)' },
  { key: 'coffee', label: 'Cup (Before & After Eating)' },
  { key: 'home', label: 'Home' },
  { key: 'droplets', label: 'Water Droplets (Bathroom / Wudu)' },
  { key: 'landmark', label: 'Mosque' },
  { key: 'compass', label: 'Compass (Travelling)' },
  { key: 'book-open', label: 'Open Book (Before Studying)' },
  { key: 'bookmark-check', label: 'Bookmark (After Studying)' },
  { key: 'sparkles', label: 'Sparkles (Wudu / Purification)' },
  { key: 'heart', label: 'Heart (Salah)' },
  { key: 'shield', label: 'Shield (Protection)' },
  { key: 'users', label: 'Family (Parents)' },
  { key: 'rotate-ccw', label: 'Repentance (Forgiveness)' },
  { key: 'graduation-cap', label: 'Knowledge' },
  { key: 'activity', label: 'Wellbeing (Good Health)' },
  { key: 'star', label: 'Star (Daily General)' },
];

export const DuaCategoryIcon: React.FC<{ iconKey: string; className?: string }> = ({
  iconKey,
  className = 'w-5 h-5',
}) => {
  switch (iconKey) {
    case 'sunrise':
      return <Sunrise className={className} />;
    case 'sunset':
      return <Sunset className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'droplets':
      return <Droplets className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'bookmark-check':
      return <BookmarkCheck className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'rotate-ccw':
      return <RotateCcw className={className} />;
    case 'graduation-cap':
      return <GraduationCap className={className} />;
    case 'activity':
      return <Activity className={className} />;
    default:
      return <Star className={className} />;
  }
};

/**
 * Compact geometric crescent-and-arch vector ornament used on featured Dua cards and kids cards.
 */
export const IslamicArchAccent: React.FC<{ className?: string; variant?: 'gold' | 'sage' }> = ({
  className = '',
  variant = 'gold',
}) => {
  const stroke = variant === 'gold' ? '#C48E24' : '#2A5F43';
  const fill = variant === 'gold' ? '#E89E2A' : '#173B2A';
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 42V22C8 13.5 16 7.5 24 4C32 7.5 40 13.5 40 22V42"
        stroke={stroke}
        strokeWidth="1.2"
        strokeOpacity="0.45"
      />
      <rect
        x="17"
        y="17"
        width="14"
        height="14"
        stroke={stroke}
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <rect
        x="17"
        y="17"
        width="14"
        height="14"
        transform="rotate(45 24 24)"
        stroke={stroke}
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <circle cx="24" cy="24" r="2.2" fill={fill} fillOpacity="0.7" />
    </svg>
  );
};
