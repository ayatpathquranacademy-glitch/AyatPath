import React from 'react';
import { Clock, GraduationCap } from 'lucide-react';
import type { TeacherGender, TeacherProfileDoc } from '../types/academy';
import { GeometricDivider } from './IslamicArt';

interface OurTeachersSectionProps {
  teachers: TeacherProfileDoc[];
  background?: 'cream' | 'white';
  className?: string;
}

/**
 * Minimal, dignified UI profile icons (non-photographic, non-cartoon, geometric linework).
 * Distinguishes male and female educators using simple clean iconography inside a soft circular frame.
 */
export const TeacherGenderIcon: React.FC<{
  gender: TeacherGender;
  size?: 'sm' | 'lg';
}> = ({ gender, size = 'lg' }) => {
  const outerSize = size === 'sm' ? 'w-10 h-10' : 'w-16 h-16';
  const svgSize = size === 'sm' ? 20 : 30;

  if (gender === 'female') {
    return (
      <span
        className={`${outerSize} rounded-full bg-[#FFF9EF] border border-[#E99A35]/40 inline-flex items-center justify-center shrink-0`}
        role="img"
        aria-label="Female teacher profile icon"
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#174D36"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {/* Minimal draped headscarf arch outline + classic profile shoulders */}
          <path d="M12 3.5c-3.3 0-5.8 2.4-6.2 5.9-.3 2.5-.6 4.2-.8 5.2" />
          <path d="M12 3.5c3.3 0 5.8 2.4 6.2 5.9.3 2.5.6 4.2.8 5.2" />
          <circle cx="12" cy="9.5" r="3" />
          <path d="M5.5 20c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`${outerSize} rounded-full bg-[#EAF2EC] border border-[#174D36]/15 inline-flex items-center justify-center shrink-0`}
      role="img"
      aria-label="Male teacher profile icon"
    >
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#174D36"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Minimal classic user profile silhouette with understated cap line */}
        <path d="M8.7 6.8c.9-.7 2.1-1.1 3.3-1.1s2.4.4 3.3 1.1" />
        <circle cx="12" cy="9.2" r="3.4" />
        <path d="M5.2 20c.9-3.6 3.6-5.5 6.8-5.5s5.9 1.9 6.8 5.5" />
      </svg>
    </span>
  );
};

export const OurTeachersSection: React.FC<OurTeachersSectionProps> = ({
  teachers,
  background = 'cream',
  className = '',
}) => {
  if (teachers.length === 0) return null;

  const sectionBg = background === 'white' ? 'bg-[#FFFFFF]' : 'bg-[#FFF9EF]';
  const cardBg = background === 'white' ? 'bg-[#FFF9EF]' : 'bg-[#FFFFFF]';

  return (
    <section
      id="our-teachers"
      aria-labelledby="our-teachers-heading"
      className={`${sectionBg} border-b border-[#E6DEC8] ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#E99A35] mb-2">
            Our Teachers
          </p>
          <h2
            id="our-teachers-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold text-[#174D36] leading-tight"
          >
            Meet Our Qualified Teachers
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-[#38493F] leading-relaxed">
            Learn the Holy Quran from experienced and dedicated Islamic educators.
          </p>
          <GeometricDivider className="mt-6" />
        </div>

        {/* Responsive Teacher Profile Grid: 1 col mobile, 2 cols tablet/laptop, 4 cols wide desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {teachers.map((teacher) => {
            const hasQualification = teacher.qualification.trim().length > 0;
            return (
              <article
                key={teacher.id}
                className={`${cardBg} rounded-2xl border border-[#174D36]/12 shadow-[0_2px_10px_rgba(23,77,54,0.05)] hover:shadow-[0_6px_20px_rgba(23,77,54,0.09)] hover:border-[#E99A35]/60 transition-all duration-200 overflow-hidden flex flex-col`}
              >
                {/* Subtle Islamic accent top bar */}
                <div
                  className={`h-1.5 w-full ${
                    teacher.gender === 'female' ? 'bg-[#E99A35]' : 'bg-[#174D36]'
                  }`}
                  aria-hidden="true"
                />

                <div className="p-6 sm:p-7 flex-1 flex flex-col items-center text-center">
                  {/* Soft Circular Gender-Specific Profile Icon */}
                  <TeacherGenderIcon gender={teacher.gender} size="lg" />

                  {/* Teacher Label */}
                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-[#875A0F]">
                    {teacher.gender === 'female' ? 'Female Teacher' : 'Male Teacher'}
                  </p>

                  {/* Teacher Name */}
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#174D36] leading-snug">
                    {teacher.name}
                  </h3>

                  {/* Delicate Separator */}
                  <span
                    className="my-4 block h-px w-12 bg-[#E99A35]/45"
                    aria-hidden="true"
                  />

                  {/* Verified Details List */}
                  <dl className="w-full space-y-3 text-left mt-auto">
                    {hasQualification && (
                      <div className="flex items-start gap-2.5 rounded-xl bg-[#EAF2EC]/70 px-3.5 py-2.5">
                        <GraduationCap className="w-4 h-4 text-[#174D36] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#174D36]/80">
                            Qualification
                          </dt>
                          <dd className="text-xs sm:text-[13px] text-[#1C2921] leading-snug mt-0.5">
                            {teacher.qualification}
                          </dd>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-2.5 rounded-xl bg-[#FFF9EF] border border-[#E6DEC8]/80 px-3.5 py-2.5">
                      <Clock className="w-4 h-4 text-[#E99A35] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#875A0F]">
                          Teaching Experience
                        </dt>
                        <dd className="text-xs sm:text-[13px] text-[#38493F] leading-snug mt-0.5">
                          {teacher.experience}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
