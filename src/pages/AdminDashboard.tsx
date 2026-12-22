import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookHeart,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react';
import { CourseEditorModal } from '../components/admin/CourseEditorModal';
import { DuainContentPanel } from '../components/admin/DuainContentPanel';
import { EnrollmentModal } from '../components/admin/EnrollmentModal';
import { LearningContentPanel } from '../components/admin/LearningContentPanel';
import { TeachersPanel } from '../components/admin/TeachersPanel';
import { AcademyLogo } from '../components/IslamicArt';
import { useAuth } from '../context/AuthContext';
import { BRAND_NAME } from '../data/defaults';
import {
  addAdminRecord,
  adminDeleteCourse,
  adminDeleteEnrollment,
  adminDeleteMessage,
  adminFetchAllCourses,
  adminFetchContactMessages,
  adminFetchEnrollments,
  adminSaveContactSettings,
  adminSaveCourse,
  adminSyncDefaultCourses,
  adminUpdateEnrollment,
  adminUpdateMessageStatus,
  listAdditionalAdmins,
  removeAdminRecord,
} from '../lib/academyService';
import {
  buildWhatsAppUrl,
  exportEnrollmentsCsv,
  formatFirestoreDate,
  validateSettingsInput,
} from '../lib/validation';
import {
  AdminRecord,
  ContactMessageRecord,
  ContactSettings,
  CourseItem,
  ENROLLMENT_STATUS_LABELS,
  EnrollmentRecord,
  EnrollmentStatus,
  MESSAGE_STATUS_LABELS,
  MessageStatus,
  PageRoute,
} from '../types/academy';

type AdminTab = 'overview' | 'enrollments' | 'courses' | 'teachers' | 'learning' | 'duain' | 'messages' | 'settings';

interface AdminDashboardProps {
  publicCourses: CourseItem[];
  contactSettings: ContactSettings;
  onRefreshPublicData: () => Promise<void>;
  onNavigate: (page: PageRoute) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  publicCourses,
  contactSettings,
  onRefreshPublicData,
  onNavigate,
}) => {
  const { user, isPrimaryAdmin, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [adminsList, setAdminsList] = useState<AdminRecord[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnrollmentStatus>('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [messageFilter, setMessageFilter] = useState<'all' | MessageStatus>('all');

  // Modals & Delete Confirmations
  const [editingEnrollment, setEditingEnrollment] = useState<EnrollmentRecord | null>(null);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<{
    type: 'enrollment' | 'course' | 'message' | 'admin';
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<ContactSettings>(contactSettings);
  const [settingsErrors, setSettingsErrors] = useState<Record<string, string>>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [syncingCourses, setSyncingCourses] = useState(false);

  // New Admin Form (Primary Owner Only)
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  useEffect(() => {
    setSettingsForm(contactSettings);
  }, [contactSettings]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 4000);
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [enr, crs, msgs] = await Promise.all([
        adminFetchEnrollments(),
        adminFetchAllCourses(),
        adminFetchContactMessages(),
      ]);
      setEnrollments(enr);
      setCourses(crs);
      setMessages(msgs);
      if (isPrimaryAdmin) {
        const adm = await listAdditionalAdmins();
        setAdminsList(adm);
      }
    } catch (err) {
      console.error('Error loading admin dashboard:', err);
      setLoadError('Unable to load academy records. Please verify administrator permissions.');
    } finally {
      setLoading(false);
    }
  }, [isPrimaryAdmin]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  // Derived KPI counts
  const stats = useMemo(() => {
    const total = enrollments.length;
    const pending = enrollments.filter((e) => e.status === 'pending').length;
    const approved = enrollments.filter((e) => e.status === 'approved').length;
    const contacted = enrollments.filter((e) => e.status === 'contacted').length;
    const newMsgs = messages.filter((m) => m.status === 'new').length;
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentNew = enrollments.filter((e) => {
      const ts = e.createdAt?.toDate ? e.createdAt.toDate().getTime() : 0;
      return ts >= sevenDaysAgo;
    }).length;
    return { total, pending, approved, contacted, newMsgs, recentNew };
  }, [enrollments, messages]);

  const availableCoursesForSelect = courses.length > 0 ? courses : publicCourses;

  const filteredEnrollments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrollments.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (courseFilter !== 'all' && r.courseId !== courseFilter) return false;
      if (!q) return true;
      return (
        r.studentName.toLowerCase().includes(q) ||
        r.enrollmentId.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.courseTitle.toLowerCase().includes(q)
      );
    });
  }, [enrollments, searchQuery, statusFilter, courseFilter]);

  const filteredMessages = useMemo(() => {
    return messages.filter((m) => messageFilter === 'all' || m.status === messageFilter);
  }, [messages, messageFilter]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      if (pendingDelete.type === 'enrollment') {
        await adminDeleteEnrollment(pendingDelete.id);
        setEnrollments((prev) => prev.filter((e) => e.id !== pendingDelete.id));
        showNotice('Enrollment record deleted.');
      } else if (pendingDelete.type === 'course') {
        await adminDeleteCourse(pendingDelete.id);
        setCourses((prev) => prev.filter((c) => c.id !== pendingDelete.id));
        await onRefreshPublicData();
        showNotice('Course deleted.');
      } else if (pendingDelete.type === 'message') {
        await adminDeleteMessage(pendingDelete.id);
        setMessages((prev) => prev.filter((m) => m.id !== pendingDelete.id));
        showNotice('Message deleted.');
      } else if (pendingDelete.type === 'admin') {
        await removeAdminRecord(pendingDelete.id);
        setAdminsList((prev) => prev.filter((a) => a.uid !== pendingDelete.id));
        showNotice('Administrator access revoked.');
      }
      setPendingDelete(null);
    } catch (err) {
      console.error('Delete failed:', err);
      setLoadError('Could not delete record. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSyncDefaultCourses = async () => {
    setSyncingCourses(true);
    try {
      await adminSyncDefaultCourses();
      const refreshed = await adminFetchAllCourses();
      setCourses(refreshed);
      await onRefreshPublicData();
      showNotice('All 7 default courses have been published to the database.');
    } catch (err) {
      console.error('Sync courses error:', err);
      setLoadError('Failed to sync default courses.');
    } finally {
      setSyncingCourses(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateSettingsInput(settingsForm);
    if (Object.keys(errs).length > 0) {
      setSettingsErrors(errs);
      return;
    }
    setSettingsErrors({});
    setSavingSettings(true);
    try {
      await adminSaveContactSettings(settingsForm);
      await onRefreshPublicData();
      showNotice('Contact settings updated live across the website.');
    } catch (err) {
      console.error('Save settings error:', err);
      setLoadError('Could not save settings. Please check URLs and contact fields.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9_\-]{6,128}$/.test(newAdminUid.trim())) {
      setLoadError('Please enter a valid Firebase user UID.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newAdminEmail.trim())) {
      setLoadError('Please enter a valid email address for the administrator.');
      return;
    }
    setAddingAdmin(true);
    try {
      await addAdminRecord(
        newAdminUid.trim(),
        newAdminEmail.trim(),
        newAdminLabel.trim() || 'Academy Administrator'
      );
      setAdminsList(await listAdditionalAdmins());
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminLabel('');
      showNotice('Authorized administrator added.');
    } catch (err) {
      console.error('Add admin failed:', err);
      setLoadError('Unable to add administrator UID.');
    } finally {
      setAddingAdmin(false);
    }
  };

  const statusTone = (status: EnrollmentStatus) => {
    if (status === 'approved') return 'text-[#175B37]';
    if (status === 'pending') return 'text-[#875A0F]';
    if (status === 'contacted') return 'text-[#205172]';
    return 'text-[#68766C]';
  };

  const navTabs: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'enrollments', label: 'Students & Enrollments', icon: Users, count: stats.pending },
    { id: 'courses', label: 'Courses', icon: BookOpen, count: courses.length },
    { id: 'teachers', label: 'Teachers', icon: UsersRound },
    { id: 'learning', label: 'Quran Content', icon: GraduationCap },
    { id: 'duain', label: 'Masnoon Duain', icon: BookHeart },
    { id: 'messages', label: 'Messages', icon: MessageSquare, count: stats.newMsgs },
    { id: 'settings', label: 'Contact & Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#122F21] text-[#EFE9DA] flex flex-col shrink-0 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-[#C48E24]/25">
        <div className="p-5 flex items-center gap-3 border-b border-[#FCFBF7]/10">
          <AcademyLogo size="sm" framed />
          <div className="min-w-0">
            <p className="font-display text-lg font-bold text-[#FCFBF7] truncate">
              AyatPath Admin
            </p>
            <p className="text-[11px] text-[#E8D8B2] truncate">{user?.email}</p>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {navTabs.map(({ id, label, icon: Icon, count }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1F4B36] text-[#FCFBF7]'
                    : 'text-[#D6D0C0] hover:bg-[#173B2A] hover:text-[#FCFBF7]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </span>
                {typeof count === 'number' && count > 0 && (
                  <span className="font-mono text-xs tabular-nums text-[#E89E2A]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#FCFBF7]/10 flex lg:flex-col gap-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="px-3.5 py-2 text-xs font-medium text-[#D6D0C0] hover:text-[#FCFBF7] text-left rounded-lg hover:bg-[#173B2A] transition-colors cursor-pointer"
          >
            View Public Website
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#E8D8B2] hover:text-[#FCFBF7] rounded-lg hover:bg-[#173B2A] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 max-w-[1400px] w-full mx-auto">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#E6DEC8]">
          <div>
            <p className="text-xs text-[#68766C]">{BRAND_NAME} · Administration</p>
            <h1 className="font-display text-3xl font-bold text-[#173B2A]">
              {navTabs.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadDashboardData()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#173B2A] bg-white border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            {(activeTab === 'overview' || activeTab === 'enrollments') && (
              <button
                type="button"
                onClick={() => exportEnrollmentsCsv(filteredEnrollments)}
                disabled={filteredEnrollments.length === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-5 p-3.5 rounded-xl bg-[#EAF3EE] border border-[#BFD5C7] text-[#173B2A] text-sm flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {loadError && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-sm flex items-center justify-between gap-4"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => setLoadError(null)}
              className="text-xs font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-[#E6DEC8] rounded-xl p-14 flex flex-col items-center justify-center text-[#526056]">
            <Loader2 className="w-6 h-6 animate-spin mb-3 text-[#173B2A]" />
            <p className="text-sm">Loading academy records...</p>
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Students', value: stats.total, sub: 'All submitted applications' },
                    { label: 'New Applications (7d)', value: stats.recentNew, sub: 'Submitted in last 7 days' },
                    { label: 'Approved Students', value: stats.approved, sub: 'Ready or active learners' },
                    { label: 'Pending Review', value: stats.pending, sub: 'Awaiting academy response' },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white border border-[#E6DEC8] rounded-xl p-5"
                    >
                      <p className="text-xs font-medium text-[#68766C]">{kpi.label}</p>
                      <p className="font-mono text-3xl font-medium text-[#173B2A] tabular-nums mt-2">
                        {kpi.value}
                      </p>
                      <p className="text-xs text-[#68766C] mt-1">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Recent Enrollments Table */}
                <div className="bg-white border border-[#E6DEC8] rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#E6DEC8] flex items-center justify-between gap-4">
                    <h2 className="font-display text-2xl font-semibold text-[#173B2A]">
                      Recent Applications
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('enrollments')}
                      className="text-xs font-semibold text-[#875A0F] hover:text-[#173B2A] cursor-pointer"
                    >
                      Manage All ({stats.total})
                    </button>
                  </div>

                  {enrollments.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#526056]">
                      No student enrollments have been submitted yet. Applications submitted via
                      the public Enrollment Form will appear here immediately.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#FAF7F0] border-b border-[#E6DEC8] text-xs font-semibold text-[#526056]">
                          <tr>
                            <th className="px-5 py-3">Enrollment ID</th>
                            <th className="px-5 py-3">Student</th>
                            <th className="px-5 py-3">Course</th>
                            <th className="px-5 py-3">Location</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E6DEC8]">
                          {enrollments.slice(0, 6).map((r) => (
                            <tr
                              key={r.id}
                              onClick={() => setEditingEnrollment(r)}
                              className="hover:bg-[#FAF7F0] cursor-pointer transition-colors"
                            >
                              <td className="px-5 py-3 font-mono text-xs text-[#875A0F] tabular-nums whitespace-nowrap">
                                {r.enrollmentId}
                              </td>
                              <td className="px-5 py-3 font-medium text-[#1C2921]">
                                {r.studentName}
                              </td>
                              <td className="px-5 py-3 text-[#526056]">{r.courseTitle}</td>
                              <td className="px-5 py-3 text-[#526056]">
                                {r.city}, {r.country}
                              </td>
                              <td className={`px-5 py-3 text-xs font-semibold ${statusTone(r.status)}`}>
                                {ENROLLMENT_STATUS_LABELS[r.status]}
                              </td>
                              <td className="px-5 py-3 text-xs text-[#68766C] text-right font-mono tabular-nums whitespace-nowrap">
                                {formatFirestoreDate(r.createdAt)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Quick setup prompt if courses aren't yet synced */}
                {courses.length === 0 && (
                  <div className="bg-[#FDFBF5] border border-[#C48E24]/50 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-sm text-[#173B2A]">
                        Customize Academy Courses in Firestore
                      </p>
                      <p className="text-xs text-[#526056] mt-1">
                        The public website is currently showing the 7 default courses. Sync them
                        to your database to edit prices, schedules, and visibility.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSyncDefaultCourses}
                      disabled={syncingCourses}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {syncingCourses && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      Publish 7 Default Courses
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ENROLLMENTS TAB */}
            {activeTab === 'enrollments' && (
              <div className="space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2ECDE] border border-[#E6DEC8] rounded-lg">
                    {(
                      [
                        ['all', 'All'],
                        ['pending', 'Pending'],
                        ['contacted', 'Contacted'],
                        ['approved', 'Approved'],
                        ['archived', 'Archived'],
                      ] as ['all' | EnrollmentStatus, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStatusFilter(key)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                          statusFilter === key
                            ? 'bg-white text-[#173B2A] font-semibold'
                            : 'text-[#526056] hover:text-[#173B2A]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <select
                      value={courseFilter}
                      onChange={(e) => setCourseFilter(e.target.value)}
                      aria-label="Filter by course"
                      className="px-3.5 py-2 text-xs bg-white border border-[#E6DEC8] rounded-lg text-[#1C2921]"
                    >
                      <option value="all">All Courses</option>
                      {availableCoursesForSelect.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.shortTitle || c.title}
                        </option>
                      ))}
                    </select>
                    <div className="relative">
                      <Search className="w-4 h-4 text-[#68766C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search name, ID, email..."
                        aria-label="Search student records"
                        className="w-full sm:w-64 pl-9 pr-3.5 py-2 text-xs bg-white border border-[#E6DEC8] rounded-lg text-[#1C2921]"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[#E6DEC8] rounded-xl overflow-hidden">
                  {filteredEnrollments.length === 0 ? (
                    <div className="p-12 text-center text-sm text-[#526056]">
                      No student enrollments match your current filters.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#FAF7F0] border-b border-[#E6DEC8] text-xs font-semibold text-[#526056]">
                          <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Student &amp; Parent</th>
                            <th className="px-4 py-3">Age / Gender</th>
                            <th className="px-4 py-3">Course</th>
                            <th className="px-4 py-3">Contact</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E6DEC8]">
                          {filteredEnrollments.map((r) => (
                            <tr key={r.id} className="hover:bg-[#FAF7F0]/70">
                              <td className="px-4 py-3 font-mono text-xs text-[#875A0F] tabular-nums whitespace-nowrap">
                                {r.enrollmentId}
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#1C2921]">{r.studentName}</p>
                                {r.parentName && (
                                  <p className="text-xs text-[#68766C]">Parent: {r.parentName}</p>
                                )}
                                <p className="text-xs text-[#68766C]">
                                  {r.city}, {r.country}
                                </p>
                              </td>
                              <td className="px-4 py-3 text-xs text-[#526056] whitespace-nowrap">
                                <span className="font-mono tabular-nums">{r.age}</span> · {r.gender}
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-xs font-medium text-[#1C2921]">
                                  {r.courseTitle}
                                </p>
                                <p className="text-xs text-[#68766C]">{r.preferredTiming}</p>
                              </td>
                              <td className="px-4 py-3 text-xs text-[#526056]">
                                <p>{r.whatsappNumber}</p>
                                <p className="truncate max-w-[180px]">{r.email}</p>
                              </td>
                              <td className={`px-4 py-3 text-xs font-semibold whitespace-nowrap ${statusTone(r.status)}`}>
                                {ENROLLMENT_STATUS_LABELS[r.status]}
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingEnrollment(r)}
                                    aria-label={`Edit ${r.studentName}`}
                                    className="p-2 rounded-md border border-[#E6DEC8] text-[#173B2A] hover:bg-[#F2ECDE] cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingDelete({
                                        type: 'enrollment',
                                        id: r.id,
                                        label: `${r.studentName} (${r.enrollmentId})`,
                                      })
                                    }
                                    aria-label={`Delete ${r.studentName}`}
                                    className="p-2 rounded-md border border-[#E5B8B8] text-[#8A2424] hover:bg-[#FDF2F2] cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* COURSES TAB */}
            {activeTab === 'courses' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#526056]">
                    Configure descriptions, tuition labels, schedules, and publication visibility.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {courses.length === 0 && (
                      <button
                        type="button"
                        onClick={handleSyncDefaultCourses}
                        disabled={syncingCourses}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#173B2A] bg-white border border-[#C48E24] rounded-lg hover:bg-[#FDF6E7] cursor-pointer"
                      >
                        {syncingCourses && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        Load 7 Default Courses
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingCourse(null)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add Course
                    </button>
                  </div>
                </div>

                {courses.length === 0 ? (
                  <div className="bg-white border border-[#E6DEC8] rounded-xl p-10 text-center">
                    <p className="font-display text-2xl text-[#173B2A] mb-2">
                      No custom courses stored yet
                    </p>
                    <p className="text-sm text-[#526056] max-w-md mx-auto mb-5">
                      Click “Load 7 Default Courses” to save the standard catalog to Firestore,
                      where you can freely configure fees, schedules, and descriptions.
                    </p>
                    <button
                      type="button"
                      onClick={handleSyncDefaultCourses}
                      disabled={syncingCourses}
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] cursor-pointer"
                    >
                      {syncingCourses && <Loader2 className="w-4 h-4 animate-spin" />}
                      Load 7 Default Courses
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {courses.map((course) => (
                      <div
                        key={course.id}
                        className="bg-white border border-[#E6DEC8] rounded-xl p-6 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#68766C] mb-2">
                            <span className="font-mono tabular-nums">
                              #{course.sortOrder} · {course.id}
                            </span>
                            <span>
                              {course.published ? 'Published' : 'Hidden'}
                              {course.featured ? ' · Featured' : ''}
                            </span>
                          </div>
                          <h3 className="font-display text-2xl font-semibold text-[#173B2A] mb-2">
                            {course.title}
                          </h3>
                          <p className="text-xs text-[#526056] leading-relaxed mb-4">
                            {course.description}
                          </p>
                          <div className="text-xs text-[#526056] space-y-1 pt-3 border-t border-[#E6DEC8]">
                            <p>
                              <strong className="text-[#1C2921]">Fee:</strong>{' '}
                              {course.feeLabel || 'Not set'}
                            </p>
                            <p>
                              <strong className="text-[#1C2921]">Schedule:</strong>{' '}
                              {course.scheduleLabel || 'Not set'}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 pt-4 border-t border-[#E6DEC8] flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingCourse(course)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                type: 'course',
                                id: course.id,
                                label: course.title,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg hover:bg-[#FDF2F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TEACHERS TAB */}
            {activeTab === 'teachers' && (
              <TeachersPanel
                onNotice={showNotice}
                onError={setLoadError}
                onRefreshPublicData={onRefreshPublicData}
              />
            )}

            {/* QURAN CONTENT TAB */}
            {activeTab === 'learning' && (
              <LearningContentPanel onNotice={showNotice} onError={setLoadError} />
            )}

            {/* MASNOON DUAIN TAB */}
            {activeTab === 'duain' && (
              <DuainContentPanel onNotice={showNotice} onError={setLoadError} />
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-5">
                <div className="inline-flex items-center gap-1 p-1 bg-[#F2ECDE] border border-[#E6DEC8] rounded-lg">
                  {(['all', 'new', 'read', 'replied'] as const).map((statusKey) => (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => setMessageFilter(statusKey)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        messageFilter === statusKey
                          ? 'bg-white text-[#173B2A] font-semibold'
                          : 'text-[#526056] hover:text-[#173B2A]'
                      }`}
                    >
                      {statusKey === 'all' ? 'All' : MESSAGE_STATUS_LABELS[statusKey]}
                    </button>
                  ))}
                </div>

                {filteredMessages.length === 0 ? (
                  <div className="bg-white border border-[#E6DEC8] rounded-xl p-12 text-center text-sm text-[#526056]">
                    No contact messages found in this view.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredMessages.map((msg) => {
                      const waUrl = buildWhatsAppUrl(
                        msg.whatsappNumber,
                        `Assalamu Alaikum ${msg.senderName}, thank you for contacting AyatPath Quran Academy regarding "${msg.subject}".`
                      );
                      return (
                        <article
                          key={msg.id}
                          className="bg-white border border-[#E6DEC8] rounded-xl p-6 space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <h3 className="font-display text-2xl font-semibold text-[#173B2A]">
                                {msg.subject}
                              </h3>
                              <p className="text-xs text-[#68766C] mt-1">
                                From <strong className="text-[#1C2921]">{msg.senderName}</strong> ·{' '}
                                {msg.email}
                                {msg.whatsappNumber ? ` · ${msg.whatsappNumber}` : ''} ·{' '}
                                {formatFirestoreDate(msg.createdAt)}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-semibold shrink-0 ${
                                msg.status === 'new'
                                  ? 'text-[#875A0F]'
                                  : msg.status === 'replied'
                                    ? 'text-[#175B37]'
                                    : 'text-[#68766C]'
                              }`}
                            >
                              {MESSAGE_STATUS_LABELS[msg.status]}
                            </span>
                          </div>

                          <p className="text-sm text-[#38493F] leading-relaxed whitespace-pre-wrap">
                            {msg.message}
                          </p>

                          <div className="pt-4 border-t border-[#E6DEC8] flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#173B2A] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg hover:bg-[#F2ECDE]"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                Reply Email
                              </a>
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#173B2A] bg-[#EAF3EE] border border-[#BFD5C7] rounded-lg"
                                >
                                  WhatsApp
                                </a>
                              )}
                              {(['read', 'replied'] as MessageStatus[]).map(
                                (next) =>
                                  msg.status !== next && (
                                    <button
                                      key={next}
                                      type="button"
                                      onClick={async () => {
                                        try {
                                          await adminUpdateMessageStatus(msg.id, next);
                                          setMessages((prev) =>
                                            prev.map((m) =>
                                              m.id === msg.id ? { ...m, status: next } : m
                                            )
                                          );
                                          showNotice(`Message marked as ${next}.`);
                                        } catch (err) {
                                          console.error('Message status update failed:', err);
                                          setLoadError('Unable to update message status. Please try again.');
                                        }
                                      }}
                                      className="px-3 py-1.5 text-xs font-medium text-[#38493F] border border-[#E6DEC8] rounded-lg hover:bg-[#FAF7F0] cursor-pointer"
                                    >
                                      Mark {MESSAGE_STATUS_LABELS[next]}
                                    </button>
                                  )
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  type: 'message',
                                  id: msg.id,
                                  label: msg.subject,
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A2424] hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div className="space-y-8 max-w-3xl">
                <form
                  onSubmit={handleSaveSettings}
                  className="bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 space-y-5"
                >
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#173B2A]">
                      Public Academy Contact Details
                    </h2>
                    <p className="text-xs text-[#68766C] mt-1">
                      Changes here update the Contact Us page, Footer, and WhatsApp buttons
                      immediately.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        Public Email Address
                      </label>
                      <input
                        type="email"
                        maxLength={120}
                        value={settingsForm.email}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, email: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      {settingsErrors.email && (
                        <p className="mt-1 text-xs text-[#8A2424]">{settingsErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        WhatsApp Number (with country code)
                      </label>
                      <input
                        type="tel"
                        maxLength={30}
                        value={settingsForm.whatsappNumber}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, whatsappNumber: e.target.value }))
                        }
                        placeholder="+44 7700 900077"
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      {settingsErrors.whatsappNumber && (
                        <p className="mt-1 text-xs text-[#8A2424]">
                          {settingsErrors.whatsappNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#38493F] mb-1">
                      Default WhatsApp Greeting Message
                    </label>
                    <input
                      type="text"
                      maxLength={300}
                      value={settingsForm.whatsappMessage}
                      onChange={(e) =>
                        setSettingsForm((p) => ({ ...p, whatsappMessage: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        Worldwide Academy Description *
                      </label>
                      <input
                        type="text"
                        maxLength={150}
                        value={settingsForm.academyLocationText}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, academyLocationText: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      {settingsErrors.academyLocationText && (
                        <p className="mt-1 text-xs text-[#8A2424]">
                          {settingsErrors.academyLocationText}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        Support Hours Note
                      </label>
                      <input
                        type="text"
                        maxLength={150}
                        value={settingsForm.supportHoursText}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, supportHoursText: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        Facebook URL (https://)
                      </label>
                      <input
                        type="url"
                        maxLength={250}
                        value={settingsForm.facebookUrl}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, facebookUrl: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      {settingsErrors.facebookUrl && (
                        <p className="mt-1 text-xs text-[#8A2424]">{settingsErrors.facebookUrl}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        Instagram URL (https://)
                      </label>
                      <input
                        type="url"
                        maxLength={250}
                        value={settingsForm.instagramUrl}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, instagramUrl: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      {settingsErrors.instagramUrl && (
                        <p className="mt-1 text-xs text-[#8A2424]">
                          {settingsErrors.instagramUrl}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#38493F] mb-1">
                        YouTube URL (https://)
                      </label>
                      <input
                        type="url"
                        maxLength={250}
                        value={settingsForm.youtubeUrl}
                        onChange={(e) =>
                          setSettingsForm((p) => ({ ...p, youtubeUrl: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      {settingsErrors.youtubeUrl && (
                        <p className="mt-1 text-xs text-[#8A2424]">{settingsErrors.youtubeUrl}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E6DEC8] flex justify-end">
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                    >
                      {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
                      Save Contact Settings
                    </button>
                  </div>
                </form>

                {/* Primary Owner Admin Access Registry */}
                {isPrimaryAdmin && (
                  <div className="bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-8 space-y-5">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-5 h-5 text-[#173B2A] shrink-0 mt-0.5" />
                      <div>
                        <h2 className="font-display text-2xl font-semibold text-[#173B2A]">
                          Authorized Administrators
                        </h2>
                        <p className="text-xs text-[#68766C] mt-1">
                          Primary owner ({user?.email}) always has access. Add additional verified
                          Firebase Auth UIDs to delegate dashboard management.
                        </p>
                      </div>
                    </div>

                    {adminsList.length > 0 && (
                      <ul className="divide-y divide-[#E6DEC8] border border-[#E6DEC8] rounded-xl">
                        {adminsList.map((adm) => (
                          <li
                            key={adm.uid}
                            className="p-3.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1C2921]">{adm.label}</p>
                              <p className="text-[#526056]">{adm.email}</p>
                              <p className="font-mono text-[11px] text-[#68766C] truncate">
                                UID: {adm.uid}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  type: 'admin',
                                  id: adm.uid,
                                  label: adm.email,
                                })
                              }
                              className="px-3 py-1.5 text-xs font-semibold text-[#8A2424] border border-[#E5B8B8] rounded-lg hover:bg-[#FDF2F2] cursor-pointer shrink-0"
                            >
                              Revoke
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Firebase User UID"
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        className="px-3.5 py-2 text-xs font-mono rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      <input
                        type="email"
                        placeholder="Admin Email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        className="px-3.5 py-2 text-xs rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      <input
                        type="text"
                        placeholder="Role Label"
                        value={newAdminLabel}
                        onChange={(e) => setNewAdminLabel(e.target.value)}
                        className="px-3.5 py-2 text-xs rounded-lg border border-[#D4C8AA] bg-[#FCFBF7]"
                      />
                      <div className="sm:col-span-3 flex justify-end">
                        <button
                          type="submit"
                          disabled={addingAdmin}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Authorize Administrator
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {editingEnrollment && (
        <EnrollmentModal
          record={editingEnrollment}
          courses={availableCoursesForSelect}
          onClose={() => setEditingEnrollment(null)}
          onSave={async (updates) => {
            await adminUpdateEnrollment(editingEnrollment, updates);
            setEnrollments((prev) =>
              prev.map((e) => (e.id === editingEnrollment.id ? { ...e, ...updates } : e))
            );
            showNotice('Student enrollment record updated.');
          }}
        />
      )}

      {editingCourse !== undefined && (
        <CourseEditorModal
          course={editingCourse}
          onClose={() => setEditingCourse(undefined)}
          onSave={async (data) => {
            await adminSaveCourse(data);
            setCourses(await adminFetchAllCourses());
            await onRefreshPublicData();
            showNotice('Course saved successfully.');
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-[#0E261B]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6DEC8] rounded-2xl max-w-md w-full p-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#173B2A]">
                Confirm Deletion
              </h2>
              <p className="text-sm text-[#526056] mt-2 leading-relaxed">
                Are you sure you want to permanently remove{' '}
                <strong className="text-[#1C2921]">{pendingDelete.label}</strong>? This action
                cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-sm font-medium text-[#38493F] bg-[#FAF7F0] border border-[#E6DEC8] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#8A2424] rounded-lg hover:bg-[#6E1C1C] disabled:opacity-60 cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
