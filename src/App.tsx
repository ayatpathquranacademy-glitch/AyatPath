import React, { useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { FloatingWhatsAppButton } from './components/SocialIcons';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DEFAULT_CONTACT_SETTINGS, DEFAULT_COURSES } from './data/defaults';
import { DEFAULT_TEACHERS } from './data/teachers';
import { fetchContactSettings, fetchPublicCourses } from './lib/academyService';
import { fetchPublicTeachers } from './lib/teachersService';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { ContactPage } from './pages/ContactPage';
import { CoursesPage } from './pages/CoursesPage';
import { EnrollPage } from './pages/EnrollPage';
import { HomePage } from './pages/HomePage';
import { MasnoonDuainPage } from './pages/MasnoonDuainPage';
import { QuranLearningPage } from './pages/QuranLearningPage';
import type { ContactSettings, CourseItem, PageRoute, TeacherProfileDoc } from './types/academy';

const PAGE_TITLES: Record<PageRoute, { title: string; description: string }> = {
  home: {
    title: 'AyatPath Quran Academy – Learn Quran Online Worldwide',
    description:
      'Your Journey Towards the Light of the Quran. Learn Quran online with Tajweed, Hifz, recitation, daily duas, and Islamic studies.',
  },
  about: {
    title: 'About Us – AyatPath Quran Academy',
    description:
      'Discover the mission, vision, teaching methodology, and global online learning approach of AyatPath Quran Academy.',
  },
  courses: {
    title: 'Courses – AyatPath Quran Academy',
    description:
      'Explore Quran Reading, Tajweed, Hifz, Basic Islamic Education, Daily Duas, Islamic Stories for Kids, and Quran Translation.',
  },
  learn: {
    title: 'Quran Learning & Tajweed – AyatPath Quran Academy',
    description:
      'Study Noorani Qaida, Tajweed rules, authentic Quran reading with English and Urdu translations, daily verses, and verified recitations.',
  },
  duain: {
    title: 'Masnoon Duain – مسنون دعائیں | AyatPath Quran Academy',
    description:
      'Learn daily Masnoon Duain with Arabic text, Roman Urdu transliteration, Urdu and English translations, verified Quran & Hadith references, and Kids learning mode.',
  },
  enroll: {
    title: 'Enroll Now – AyatPath Quran Academy',
    description:
      'Submit your student enrollment application online and receive a unique reference ID from AyatPath Quran Academy.',
  },
  contact: {
    title: 'Contact Us – AyatPath Quran Academy',
    description:
      'Get in touch with AyatPath Quran Academy for course inquiries, scheduling, and worldwide online Quran classes.',
  },
  admin: {
    title: 'Admin Portal – AyatPath Quran Academy',
    description: 'Authorized administrator workspace for AyatPath Quran Academy.',
  },
};

function routeFromPath(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/about') return 'about';
  if (clean === '/courses') return 'courses';
  if (clean === '/learn' || clean === '/quran-learning') return 'learn';
  if (clean === '/duain' || clean === '/masnoon-duain') return 'duain';
  if (clean === '/enroll') return 'enroll';
  if (clean === '/contact') return 'contact';
  if (clean === '/admin') return 'admin';
  return 'home';
}

function pathFromRoute(route: PageRoute): string {
  return route === 'home' ? '/' : `/${route}`;
}

const AcademyApp: React.FC = () => {
  const { authReady, isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageRoute>(() =>
    routeFromPath(window.location.pathname)
  );
  const [preselectedCourseId, setPreselectedCourseId] = useState<string | undefined>(undefined);
  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [contactSettings, setContactSettings] = useState<ContactSettings>(DEFAULT_CONTACT_SETTINGS);
  const [teachers, setTeachers] = useState<TeacherProfileDoc[]>(() =>
    DEFAULT_TEACHERS.map((t) => ({ ...t, updatedAt: null }))
  );

  const refreshPublicData = useCallback(async () => {
    const [loadedCourses, loadedSettings, loadedTeachers] = await Promise.all([
      fetchPublicCourses(),
      fetchContactSettings(),
      fetchPublicTeachers(),
    ]);
    setCourses(loadedCourses);
    setContactSettings(loadedSettings);
    setTeachers(loadedTeachers);
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const meta = PAGE_TITLES[currentPage];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) {
      descTag.setAttribute('content', meta.description);
    }
  }, [currentPage]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPage(routeFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    const targetPath = pathFromRoute(page);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleEnrollCourse = useCallback(
    (courseId: string) => {
      setPreselectedCourseId(courseId);
      navigate('enroll');
    },
    [navigate]
  );

  // Admin dashboard gets full-screen workspace chrome when authenticated & authorized
  if (currentPage === 'admin') {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-[#FAF7F0] flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-[#173B2A]" />
        </div>
      );
    }
    if (isAdmin) {
      return (
        <AdminDashboard
          publicCourses={courses}
          contactSettings={contactSettings}
          onRefreshPublicData={refreshPublicData}
          onNavigate={navigate}
        />
      );
    }
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF7F0]">
        <Navbar currentPage={currentPage} settings={contactSettings} onNavigate={navigate} />
        <main id="main-content" className="flex-1">
          <AdminLoginPage onNavigate={navigate} />
        </main>
        <Footer settings={contactSettings} onNavigate={navigate} />
        <FloatingWhatsAppButton settings={contactSettings} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar currentPage={currentPage} settings={contactSettings} onNavigate={navigate} />
      <main id="main-content" className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            courses={courses}
            teachers={teachers}
            settings={contactSettings}
            onNavigate={navigate}
            onEnrollCourse={handleEnrollCourse}
          />
        )}
        {currentPage === 'about' && <AboutPage teachers={teachers} onNavigate={navigate} />}
        {currentPage === 'courses' && (
          <CoursesPage courses={courses} onEnrollCourse={handleEnrollCourse} />
        )}
        {currentPage === 'learn' && <QuranLearningPage onNavigate={navigate} />}
        {currentPage === 'duain' && <MasnoonDuainPage onNavigate={navigate} />}
        {currentPage === 'enroll' && (
          <EnrollPage
            courses={courses}
            settings={contactSettings}
            preselectedCourseId={preselectedCourseId}
            onNavigate={navigate}
          />
        )}
        {currentPage === 'contact' && <ContactPage settings={contactSettings} />}
      </main>
      <Footer settings={contactSettings} onNavigate={navigate} />
      <FloatingWhatsAppButton settings={contactSettings} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AcademyApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
