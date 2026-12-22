import React, { useState } from 'react';
import { Mail, Menu, X } from 'lucide-react';
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_MAILTO_URL,
  OFFICIAL_WHATSAPP_MESSAGE,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_YOUTUBE_URL,
  resolveOfficialEmail,
} from '../data/defaults';
import { buildWhatsAppUrl } from '../lib/validation';
import type { ContactSettings, PageRoute } from '../types/academy';
import { AcademyLogo } from './IslamicArt';
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from './SocialIcons';

interface NavbarProps {
  currentPage: PageRoute;
  settings?: ContactSettings;
  onNavigate: (page: PageRoute) => void;
}

const NAV_ITEMS: { page: PageRoute; label: string }[] = [
  { page: 'home', label: 'Home' },
  { page: 'about', label: 'About' },
  { page: 'courses', label: 'Courses' },
  { page: 'learn', label: 'Quran Learning' },
  { page: 'duain', label: 'Masnoon Duain' },
  { page: 'contact', label: 'Contact' },
  { page: 'admin', label: 'Admin' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, settings, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  const activeEmail = resolveOfficialEmail(settings?.email);

  const socialLinks = [
    {
      label: 'Facebook',
      href: settings?.facebookUrl || OFFICIAL_FACEBOOK_URL,
      Icon: FacebookIcon,
    },
    {
      label: 'Instagram',
      href: settings?.instagramUrl || OFFICIAL_INSTAGRAM_URL,
      Icon: InstagramIcon,
    },
    {
      label: 'YouTube',
      href: settings?.youtubeUrl || OFFICIAL_YOUTUBE_URL,
      Icon: YouTubeIcon,
    },
    {
      label: 'WhatsApp',
      href: buildWhatsAppUrl(
        settings?.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER,
        settings?.whatsappMessage || OFFICIAL_WHATSAPP_MESSAGE
      ),
      Icon: WhatsAppIcon,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E6DEC8]">
      {/* Slim social & email utility bar in heritage dark forest green */}
      <div className="bg-[#122F21] text-[#E8D8B2] border-b border-[#C48E24]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-xs">
          <span className="hidden md:inline truncate text-[#E8D8B2]/90">
            {BRAND_TAGLINE}
          </span>
          <div className="flex items-center gap-3 ml-auto">
            <a
              href={activeEmail ? `mailto:${activeEmail}` : OFFICIAL_MAILTO_URL}
              aria-label={`Email ${BRAND_NAME}`}
              title={activeEmail}
              className="inline-flex items-center gap-1.5 text-[#FCFBF7]/90 hover:text-[#E89E2A] transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{activeEmail}</span>
            </a>
            <span className="h-3.5 w-px bg-[#FCFBF7]/20" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${BRAND_NAME} on ${label}`}
                  title={label}
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[#FCFBF7]/90 hover:text-[#E89E2A] hover:bg-[#FCFBF7]/10 transition-colors"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup with official logo */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md"
          aria-label={`${BRAND_NAME} home`}
        >
          <AcademyLogo size="md" />
          <span className="font-display text-2xl font-bold tracking-tight text-[#173B2A]">
            AyatPath
          </span>
        </button>

        {/* Zone 2: 7 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium text-[#38493F]"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#173B2A] font-semibold'
                    : 'text-[#526056] hover:text-[#173B2A]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[20px] h-[2px] bg-[#C48E24]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('enroll')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enroll Now
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E6DEC8] text-[#173B2A] hover:bg-[#FAF7F0] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-[#E6DEC8] px-4 pt-3 pb-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.page;
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                aria-current={active ? 'page' : undefined}
                className={`block w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FAF7F0] text-[#173B2A] font-semibold'
                    : 'text-[#38493F] hover:bg-[#FAF7F0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNav('enroll')}
              className="w-full py-3 px-5 rounded-lg bg-[#173B2A] text-[#FCFBF7] text-sm font-semibold hover:bg-[#1F4B36] transition-colors cursor-pointer"
            >
              Enroll Now
            </button>
          </div>
          <div className="pt-4 mt-3 border-t border-[#E6DEC8] flex items-center justify-between px-2">
            <span className="text-xs font-medium text-[#526056]">Follow AyatPath</span>
            <div className="flex items-center gap-2">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${BRAND_NAME} on ${label}`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E6DEC8] bg-[#FAF7F0] text-[#173B2A] hover:border-[#C48E24] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
