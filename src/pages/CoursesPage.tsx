import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Clock, Search, Users, Wallet } from 'lucide-react';
import type { CourseItem } from '../types/academy';

interface CoursesPageProps {
  courses: CourseItem[];
  onEnrollCourse: (courseId: string) => void;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({ courses, onEnrollCourse }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'featured'>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      if (filterMode === 'featured' && !course.featured) return false;
      if (!q) return true;
      return (
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.suitableFor.toLowerCase().includes(q)
      );
    });
  }, [courses, searchQuery, filterMode]);

  return (
    <div className="fade-enter">
      {/* Header */}
      <section className="bg-[#173B2A] text-[#FCFBF7] islamic-lattice-dark border-b border-[#C48E24]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <p className="text-sm font-medium text-[#E8D8B2] mb-3">Courses &amp; Programs</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight max-w-3xl">
            Structured Quran &amp; Islamic Studies for Every Stage
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#D9D2C2] leading-relaxed max-w-2xl">
            Explore our complete range of online courses. Tuition and class schedules are not
            fixed arbitrarily—they are tailored and configured by the academy administrator to
            suit each learner and family.
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="bg-[#FAF7F0] min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-[#E6DEC8]">
            <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECDE] border border-[#E6DEC8] rounded-lg self-start">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-white text-[#173B2A] font-semibold'
                    : 'text-[#526056] hover:text-[#173B2A]'
                }`}
              >
                All Courses ({courses.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('featured')}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterMode === 'featured'
                    ? 'bg-white text-[#173B2A] font-semibold'
                    : 'text-[#526056] hover:text-[#173B2A]'
                }`}
              >
                Featured
              </button>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#68766C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses or topics..."
                aria-label="Search courses"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E6DEC8] rounded-lg text-[#1C2921] placeholder:text-[#68766C] focus:border-[#173B2A] transition-colors"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E6DEC8] rounded-xl p-12 text-center">
              <p className="font-display text-2xl text-[#173B2A] mb-2">
                No matching courses found
              </p>
              <p className="text-sm text-[#526056] mb-5">
                Try clearing your search or switching back to all courses.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterMode('all');
                }}
                className="px-5 py-2.5 text-sm font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
              {filtered.map((course, idx) => (
                <article
                  key={course.id}
                  className="bg-white border border-[#E6DEC8] rounded-2xl p-7 sm:p-8 flex flex-col justify-between transition-colors hover:border-[#C48E24]/80"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#68766C] mb-3">
                      <span className="font-mono tabular-nums text-[#875A0F]">
                        {String(idx + 1).padStart(2, '0')}. Course
                      </span>
                      {course.featured && (
                        <span className="text-[#875A0F] font-medium">Featured Program</span>
                      )}
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#173B2A] mb-3">
                      {course.title}
                    </h2>
                    <p className="text-sm text-[#38493F] leading-relaxed mb-6">
                      {course.description}
                    </p>

                    <div className="mb-6">
                      <h3 className="text-xs font-semibold text-[#173B2A] tracking-wide mb-3">
                        Learning Benefits
                      </h3>
                      <ul className="space-y-2">
                        {course.benefits.map((benefit, bIdx) => (
                          <li
                            key={`${course.id}-b-${bIdx}`}
                            className="flex items-start gap-2.5 text-sm text-[#526056]"
                          >
                            <Check className="w-4 h-4 text-[#C48E24] mt-0.5 shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2.5 pt-5 border-t border-[#E6DEC8] text-xs sm:text-sm text-[#526056]">
                      <div className="flex items-start gap-2.5">
                        <Users className="w-4 h-4 text-[#173B2A] mt-0.5 shrink-0" />
                        <span>
                          <strong className="font-semibold text-[#1C2921]">
                            Suitable Students:
                          </strong>{' '}
                          {course.suitableFor}
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Wallet className="w-4 h-4 text-[#173B2A] mt-0.5 shrink-0" />
                        <span>
                          <strong className="font-semibold text-[#1C2921]">Fee:</strong>{' '}
                          {course.feeLabel || 'Configured by academy administrator'}
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-[#173B2A] mt-0.5 shrink-0" />
                        <span>
                          <strong className="font-semibold text-[#1C2921]">Schedule:</strong>{' '}
                          {course.scheduleLabel || 'Configured by academy administrator'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#E6DEC8]">
                    <button
                      type="button"
                      onClick={() => onEnrollCourse(course.id)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
                    >
                      Enroll Now
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
