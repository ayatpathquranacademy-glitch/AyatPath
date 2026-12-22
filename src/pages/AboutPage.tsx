import React from 'react';
import { ArrowRight, BookOpen, Compass, Globe, HeartHandshake, Mail, Sparkles } from 'lucide-react';
import { AcademyLogo, GeometricDivider } from '../components/IslamicArt';
import { OurTeachersSection } from '../components/OurTeachersSection';
import { BRAND_NAME, BRAND_TAGLINE, OFFICIAL_EMAIL, OFFICIAL_MAILTO_URL } from '../data/defaults';
import type { PageRoute, TeacherProfileDoc } from '../types/academy';

interface AboutPageProps {
  teachers: TeacherProfileDoc[];
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ teachers, onNavigate }) => {
  const pillars = [
    {
      index: '01',
      title: 'Sincerity & Respect',
      description:
        'Quran learning begins with adab (manners), humility, and genuine warmth between teacher and student.',
    },
    {
      index: '02',
      title: 'Accuracy in Recitation',
      description:
        'We uphold correct pronunciation, letter articulation points (Makharij), and classical Tajweed rules from day one.',
    },
    {
      index: '03',
      title: 'Steady, Joyful Progress',
      description:
        'Encouragement and consistent revision build lifelong confidence rather than rushed memorization.',
    },
    {
      index: '04',
      title: 'Partnership with Families',
      description:
        'Parents and adult students stay informed on milestones, areas needing practice, and upcoming learning steps.',
    },
  ];

  return (
    <div className="fade-enter">
      {/* Page Header */}
      <section className="bg-[#173B2A] text-[#FCFBF7] islamic-lattice-dark border-b border-[#C48E24]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#E8D8B2] mb-3">About Us</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
              A Peaceful Home for Lifelong Quran Education
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#D9D2C2] leading-relaxed">
              {BRAND_NAME} exists to make authentic, caring, and structured Quran learning
              accessible to families across the globe—guided by our enduring tagline: “{BRAND_TAGLINE}”
            </p>
          </div>
        </div>
      </section>

      {/* Academy Overview */}
      <section className="bg-white border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col items-center text-center bg-[#FAF7F0] border border-[#E6DEC8] rounded-2xl p-10">
            <AcademyLogo size="xl" framed className="mb-6" />
            <h2 className="font-display text-2xl font-bold text-[#173B2A]">{BRAND_NAME}</h2>
            <p className="text-sm text-[#875A0F] mt-2">{BRAND_TAGLINE}</p>
            <GeometricDivider className="mt-6" />
            <p className="mt-6 text-sm text-[#526056] leading-relaxed">
              Serving learners worldwide through structured online classes tailored for children,
              teenagers, and adults.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-sm font-medium text-[#875A0F] mb-2">Who We Are</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A]">
                Dedicated to Clarity, Character, and Care
              </h2>
            </div>
            <p className="text-base text-[#38493F] leading-relaxed">
              Many families wish for their children—and themselves—to build a close, lasting
              bond with the Holy Quran, yet struggle with busy routines, long commutes, or
              inconsistent local options. {BRAND_NAME} brings thoughtful, structured Islamic
              instruction directly into the home.
            </p>
            <p className="text-base text-[#526056] leading-relaxed">
              From early Arabic reading to Tajweed mastery, Hifz memorization, authentic daily
              duas, Islamic stories for kids, and Quran translation, every curriculum track is
              designed to unite sound knowledge with kindness and practical everyday living.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-[#FAF7F0] border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-10">
            <span className="w-11 h-11 rounded-lg bg-[#F2ECDE] text-[#173B2A] flex items-center justify-center mb-5">
              <Compass className="w-5 h-5" />
            </span>
            <h2 className="font-display text-3xl font-semibold text-[#173B2A] mb-4">
              Our Mission
            </h2>
            <p className="text-sm sm:text-base text-[#526056] leading-relaxed">
              To deliver trustworthy, accessible, and deeply respectful online Quran education
              that empowers students of every age to recite accurately, understand thoughtfully,
              and carry the light of the Quran into their daily character and worship.
            </p>
          </div>

          <div className="bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-10">
            <span className="w-11 h-11 rounded-lg bg-[#F2ECDE] text-[#173B2A] flex items-center justify-center mb-5">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="font-display text-3xl font-semibold text-[#173B2A] mb-4">
              Our Vision
            </h2>
            <p className="text-sm sm:text-base text-[#526056] leading-relaxed">
              To nurture a global community of confident, sincere learners across generations who
              love the Book of Allah, preserve its recitation with excellence, and illuminate
              their homes and communities with prophetic manners.
            </p>
          </div>
        </div>
      </section>

      {/* Teaching Methodology & Commitment */}
      <section className="bg-white border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#875A0F] mb-2">How We Teach</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A]">
              Methodology &amp; Commitment to Excellence
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar) => (
              <div key={pillar.index} className="pt-5 border-t border-[#E6DEC8]">
                <p className="font-mono text-xs text-[#875A0F] tabular-nums mb-2">
                  {pillar.index}.
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#173B2A] mb-2.5">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#526056] leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Qualified Teachers */}
      <OurTeachersSection teachers={teachers} background="cream" />

      {/* Worldwide Online Learning */}
      <section className="bg-[#FAF7F0] islamic-lattice-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 text-[#875A0F] text-sm font-medium mb-3">
                <Globe className="w-4 h-4" />
                <span>Worldwide Online Learning Approach</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A] mb-4">
                Connecting Students Across Every Time Zone
              </h2>
              <p className="text-sm sm:text-base text-[#526056] leading-relaxed mb-6">
                Whether your family lives in Europe, North America, the Middle East, Asia,
                Africa, or Oceania, {BRAND_NAME} adapts class schedules around your local time
                zone. Rather than imposing rigid timetables or fixed fees before understanding
                your needs, our academy coordinates class timings and tuition details directly
                with you after enrollment.
              </p>
              <div className="flex flex-wrap items-center gap-6 text-sm text-[#38493F]">
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#173B2A]" />
                  Live interactive online sessions
                </span>
                <span className="inline-flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-[#173B2A]" />
                  Dedicated support for parents &amp; adults
                </span>
                <a
                  href={OFFICIAL_MAILTO_URL}
                  className="inline-flex items-center gap-2 text-[#173B2A] font-medium hover:text-[#875A0F] underline underline-offset-4 break-all"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {OFFICIAL_EMAIL}
                </a>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onNavigate('courses')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
              >
                Explore Our Courses
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('enroll')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] transition-colors cursor-pointer"
              >
                Enroll a Student
              </button>
              <a
                href={OFFICIAL_MAILTO_URL}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#173B2A] border border-[#C48E24]/60 rounded-lg hover:bg-[#FDF6E7] transition-colors"
              >
                <Mail className="w-4 h-4" />
                Send Us an Email
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
