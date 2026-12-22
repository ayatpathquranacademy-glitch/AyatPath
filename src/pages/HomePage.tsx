import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Globe,
  HeartHandshake,
  Mail,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  GeometricDivider,
  MihrabHeroIllustration,
  StarEmblem,
} from '../components/IslamicArt';
import { OurTeachersSection } from '../components/OurTeachersSection';
import {
  BRAND_NAME,
  BRAND_TAGLINE,
  SAMPLE_TESTIMONIALS,
} from '../data/defaults';
import { buildWhatsAppUrl } from '../lib/validation';
import type { ContactSettings, CourseItem, PageRoute, TeacherProfileDoc } from '../types/academy';

interface HomePageProps {
  courses: CourseItem[];
  teachers: TeacherProfileDoc[];
  settings: ContactSettings;
  onNavigate: (page: PageRoute) => void;
  onEnrollCourse: (courseId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  courses,
  teachers,
  settings,
  onNavigate,
  onEnrollCourse,
}) => {
  const featuredCourses = courses.filter((c) => c.featured).slice(0, 4);
  const displayFeatured =
    featuredCourses.length > 0 ? featuredCourses : courses.slice(0, 4);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    settings.whatsappMessage
  );

  const reasons = [
    {
      index: '01',
      title: 'Dedicated One-on-One Attention',
      text: 'Lessons are paced around each learner’s age, background, and comfort so questions are always welcomed and progress feels steady.',
    },
    {
      index: '02',
      title: 'Tajweed-Rooted Curriculum',
      text: 'Proper articulation and respect for the Book of Allah sit at the center of every reading, memorization, and review class.',
    },
    {
      index: '03',
      title: 'Flexible Worldwide Scheduling',
      text: 'Families across continents choose preferred days and times that harmonize with school, work, and home routines.',
    },
    {
      index: '04',
      title: 'Safe, Encouraging Environment',
      text: 'Calm, respectful teaching builds genuine love for the Quran alongside sound Islamic character and daily remembrance.',
    },
  ];

  const teachingSteps = [
    {
      step: '01',
      title: 'Warm Placement Assessment',
      description:
        'We begin by listening kindly to understand current reading familiarity, goals, and preferred learning pace.',
    },
    {
      step: '02',
      title: 'Personalized Study Plan',
      description:
        'Each student receives a clear pathway—whether starting from Noorani Qaida, perfecting Tajweed, or beginning Hifz.',
    },
    {
      step: '03',
      title: 'Live Interactive Sessions',
      description:
        'Real-time guidance, gentle recitation correction, and short reflections keep children and adults engaged.',
    },
    {
      step: '04',
      title: 'Consistent Review & Family Updates',
      description:
        'Structured revision safeguards every lesson while parents receive clear updates on growth and upcoming goals.',
    },
  ];

  const benefits = [
    { icon: Globe, text: 'Learn from home anywhere in the world without commuting.' },
    { icon: Clock, text: 'Class schedules and timings tailored to your family calendar.' },
    { icon: Users, text: 'Programs thoughtfully adapted for young kids, teens, and adults.' },
    { icon: HeartHandshake, text: 'Patient guidance that builds confidence alongside accuracy.' },
    { icon: BookOpen, text: 'Balanced focus on recitation, Tajweed, duas, and understanding.' },
    { icon: ShieldCheck, text: 'Privacy-conscious enrollment and direct communication with academy leadership.' },
  ];

  return (
    <div className="fade-enter">
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#FAF7F0] islamic-lattice-light border-b border-[#E6DEC8] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-[#875A0F] mb-4 tracking-wide">
                {BRAND_NAME} · {BRAND_TAGLINE}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#173B2A] leading-[1.08] tracking-tight max-w-2xl">
                Learn Quran Online with Confidence and Love.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-[#38493F] leading-relaxed max-w-xl">
                A serene, trustworthy online academy helping children, youth, and adults build
                fluent recitation, accurate Tajweed, lasting memorization, and heartfelt
                understanding from the comfort of home.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('enroll')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
                >
                  Enroll Now
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#173B2A] bg-white border border-[#C48E24]/60 rounded-lg hover:bg-[#F2ECDE] transition-colors cursor-pointer"
                >
                  Explore Courses
                </button>
              </div>
              <div className="mt-10 pt-6 border-t border-[#E6DEC8] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#526056]">
                <span>Worldwide Online Classes</span>
                <span aria-hidden="true" className="text-[#C48E24]">·</span>
                <span>Children, Teens &amp; Adults</span>
                <span aria-hidden="true" className="text-[#C48E24]">·</span>
                <span>7 Structured Programs</span>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <MihrabHeroIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* 2. ACADEMY INTRODUCTION */}
      <section className="bg-white border-b border-[#E6DEC8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <StarEmblem className="mx-auto text-[#C48E24] mb-5" />
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A] leading-tight">
            Rooted in Reverence, Designed for Modern Families
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#526056] leading-relaxed max-w-3xl mx-auto">
            At {BRAND_NAME}, we believe Quran education should feel peaceful, encouraging, and
            deeply meaningful. Whether a child is recognizing the very first Arabic letter or an
            adult is refining Tajweed after a busy workday, our approach honors traditional
            accuracy while making online learning clear and accessible across every time zone.
          </p>
          <GeometricDivider className="mt-10" />
        </div>
      </section>

      {/* 3. FEATURED COURSES */}
      <section className="bg-[#FAF7F0] border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-sm font-medium text-[#875A0F] mb-2">Academy Curriculum</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A]">
                Featured Courses
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B2A] hover:text-[#875A0F] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              View All {courses.length} Courses
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayFeatured.map((course, idx) => (
              <article
                key={course.id}
                className="bg-white border border-[#E6DEC8] rounded-xl p-7 flex flex-col justify-between transition-colors hover:border-[#C48E24]/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-[#68766C] mb-3">
                    <span className="font-mono tabular-nums text-[#875A0F]">
                      0{idx + 1}. Program
                    </span>
                    <span>{course.scheduleLabel ? 'Flexible Online' : 'Open Enrollment'}</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#173B2A] mb-3">
                    {course.title}
                  </h3>
                  <p className="text-sm text-[#526056] leading-relaxed mb-5">
                    {course.description}
                  </p>
                  <p className="text-xs text-[#68766C] mb-6">
                    <span className="font-semibold text-[#38493F]">Suitable for:</span>{' '}
                    {course.suitableFor}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E6DEC8] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#68766C]">
                    {course.feeLabel || 'Fee arranged upon inquiry'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEnrollCourse(course.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B2A] hover:text-[#875A0F] transition-colors cursor-pointer"
                  >
                    Enroll Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE AYATPATH? */}
      <section className="bg-white border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-medium text-[#875A0F] mb-2">Our Distinction</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A] leading-tight">
                Why Choose AyatPath?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#526056] leading-relaxed">
                We focus on clarity, sincerity, and steady daily progress—giving families a
                dependable academic home for Quranic learning.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B2A] hover:text-[#875A0F] transition-colors cursor-pointer"
              >
                Read Our Mission &amp; Vision
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
              {reasons.map((item) => (
                <div key={item.index} className="pt-5 border-t border-[#E6DEC8]">
                  <p className="font-mono text-xs text-[#875A0F] tabular-nums mb-2">
                    {item.index}.
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#173B2A] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#526056] leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. MEET OUR QUALIFIED TEACHERS */}
      <OurTeachersSection teachers={teachers} background="cream" />

      {/* 6. OUR TEACHING APPROACH */}
      <section className="bg-[#173B2A] text-[#FAF7F0] islamic-lattice-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#E8D8B2] mb-2">Methodology</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FCFBF7]">
              Our Teaching Approach
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#D9D2C2] leading-relaxed">
              Every learner advances through a thoughtful four-step cycle that balances warmth
              with structured mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {teachingSteps.map((s) => (
              <div
                key={s.step}
                className="bg-[#122F21]/80 border border-[#E89E2A]/25 rounded-xl p-6"
              >
                <p className="font-mono text-sm text-[#E89E2A] tabular-nums mb-3">
                  Step {s.step}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#FCFBF7] mb-2.5">
                  {s.title}
                </h3>
                <p className="text-sm text-[#D6D0C0] leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. STUDENT BENEFITS */}
      <section className="bg-[#FAF7F0] border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-[#875A0F] mb-2">Designed for Learners</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A]">
              Student Benefits
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {benefits.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-start gap-4 bg-white border border-[#E6DEC8] rounded-xl p-5"
              >
                <span className="w-10 h-10 rounded-lg bg-[#F2ECDE] text-[#173B2A] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <p className="text-sm text-[#38493F] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SAMPLE TESTIMONIALS (CLEARLY IDENTIFIED AS SAMPLES) */}
      <section className="bg-white border-b border-[#E6DEC8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-sm font-medium text-[#875A0F] mb-2">
                Community Reflections · Sample Testimonials
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A]">
                Stories from Families &amp; Learners
              </h2>
            </div>
            <p className="text-xs text-[#68766C] max-w-xs">
              Note: The entries below are illustrative sample testimonials shown until replaced
              with verified student reviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="bg-[#FAF7F0] border border-[#E6DEC8] rounded-xl p-7 flex flex-col justify-between"
              >
                <blockquote className="text-sm text-[#38493F] leading-relaxed mb-6">
                  “{item.quote}”
                </blockquote>
                <figcaption className="pt-4 border-t border-[#E6DEC8]">
                  <p className="font-semibold text-sm text-[#173B2A]">{item.name}</p>
                  <p className="text-xs text-[#68766C] mt-1">
                    {item.role} · {item.location}
                  </p>
                  <p className="text-xs text-[#875A0F] mt-1">{item.course}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CONTACT & ENROLLMENT INVITATION */}
      <section className="bg-[#FAF7F0] islamic-lattice-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#875A0F] mb-2">Begin Your Journey</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#173B2A] leading-tight">
                Ready to Start Learning with AyatPath Quran Academy?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#526056] leading-relaxed max-w-xl">
                Submit a quick enrollment inquiry to request class placement, or reach out to
                our team with questions about courses, schedules, and family arrangements.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-[#38493F]">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#173B2A] shrink-0" />
                  Unique enrollment reference ID generated immediately
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-[#173B2A] shrink-0" />
                  Pricing and class schedules confirmed directly by the academy
                </li>
              </ul>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onNavigate('enroll')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
              >
                Open Enrollment Form
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                Contact Academy
              </button>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#173B2A] border border-[#C48E24]/50 rounded-lg hover:bg-[#FDF6E7] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
