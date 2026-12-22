import React from 'react';
import { Globe, Mail } from 'lucide-react';
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_WHATSAPP_MESSAGE,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_YOUTUBE_URL,
  resolveOfficialEmail,
} from '../data/defaults';
import { buildWhatsAppUrl } from '../lib/validation';
import type { ContactSettings, PageRoute } from '../types/academy';
import { AcademyLogo } from './IslamicArt';
import { FacebookIcon, InstagramIcon, WhatsAppIcon, YouTubeIcon } from './SocialIcons';

interface FooterProps {
  settings: ContactSettings;
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  const activeEmail = resolveOfficialEmail(settings.email);
  const whatsappNumber = settings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    settings.whatsappMessage || OFFICIAL_WHATSAPP_MESSAGE
  );
  const year = new Date().getFullYear();

  const socialChannels = [
    {
      label: 'Facebook',
      href: settings.facebookUrl || OFFICIAL_FACEBOOK_URL,
      Icon: FacebookIcon,
    },
    {
      label: 'Instagram',
      href: settings.instagramUrl || OFFICIAL_INSTAGRAM_URL,
      Icon: InstagramIcon,
    },
    {
      label: 'YouTube',
      href: settings.youtubeUrl || OFFICIAL_YOUTUBE_URL,
      Icon: YouTubeIcon,
    },
    {
      label: 'WhatsApp',
      href: whatsappUrl,
      Icon: WhatsAppIcon,
    },
  ];

  return (
    <footer className="bg-[#122F21] text-[#EFE9DA] islamic-lattice-dark border-t border-[#C48E24]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Connect With AyatPath Quran Academy Social Banner */}
        <div className="pb-10 mb-10 border-b border-[#FCFBF7]/15 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FCFBF7]">
              Connect With AyatPath Quran Academy
            </h2>
            <p className="text-sm text-[#D6D0C0] mt-1.5">
              Follow us and stay connected with your Quran learning journey.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {socialChannels.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} - ${BRAND_NAME}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E89E2A]/35 bg-[#173B2A]/80 text-sm font-medium text-[#FCFBF7] hover:border-[#E89E2A] hover:text-[#E89E2A] hover:-translate-y-0.5 transition-all duration-200"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4 mb-5">
              <AcademyLogo size="lg" framed />
              <div>
                <p className="font-display text-2xl font-bold text-[#FCFBF7] leading-tight">
                  {BRAND_NAME}
                </p>
                <p className="text-sm text-[#E8D8B2] mt-1">{BRAND_TAGLINE}</p>
              </div>
            </div>
            <p className="text-sm text-[#D6D0C0] leading-relaxed max-w-md">
              Dedicated to nurturing a lifelong connection with the Holy Quran through calm,
              structured, and trustworthy online instruction for learners of all ages worldwide.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-lg font-semibold text-[#FCFBF7] mb-4">
              Explore Academy
            </h3>
            <ul className="space-y-2.5 text-sm text-[#D6D0C0]">
              {(
                [
                  ['home', 'Home'],
                  ['about', 'About Us'],
                  ['courses', 'Courses'],
                  ['learn', 'Quran Learning'],
                  ['duain', 'Masnoon Duain'],
                  ['enroll', 'Student Enrollment'],
                  ['contact', 'Contact Us'],
                  ['admin', 'Admin Portal'],
                ] as [PageRoute, string][]
              ).map(([page, label]) => (
                <li key={page}>
                  <button
                    type="button"
                    onClick={() => onNavigate(page)}
                    className="hover:text-[#E89E2A] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-4">
            <h3 className="font-display text-lg font-semibold text-[#FCFBF7] mb-4">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-sm text-[#D6D0C0]">
              <li className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-[#E89E2A] mt-0.5 shrink-0" />
                <span>{settings.academyLocationText}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E89E2A] shrink-0" />
                <a
                  href={`mailto:${activeEmail}`}
                  className="hover:text-[#E89E2A] transition-colors break-all"
                >
                  {activeEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <WhatsAppIcon className="w-4 h-4 text-[#E89E2A] shrink-0" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E89E2A] transition-colors"
                >
                  WhatsApp: {whatsappNumber}
                </a>
              </li>
              <li className="pt-2">
                <a
                  href={`mailto:${activeEmail}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E89E2A]/45 text-xs font-semibold text-[#FCFBF7] hover:bg-[#173B2A] hover:text-[#E89E2A] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Send Us an Email
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FCFBF7]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C7C1B0]">
          <p>
            © {year} {BRAND_NAME}. All rights reserved.
          </p>
          <p>{BRAND_TAGLINE}</p>
        </div>
      </div>
    </footer>
  );
};
