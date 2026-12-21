import React from 'react';
import { AlertCircle, ArrowLeft, LogIn, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AcademyLogo } from '../components/IslamicArt';
import { useAuth } from '../context/AuthContext';
import { BRAND_NAME, BRAND_TAGLINE } from '../data/defaults';
import type { PageRoute } from '../types/academy';

interface AdminLoginPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onNavigate }) => {
  const { user, authError, signInWithGoogle, signOut, clearAuthError } = useAuth();

  return (
    <section className="min-h-[82vh] bg-[#FAF7F0] islamic-lattice-light flex items-center justify-center px-4 py-14 fade-enter">
      <div className="max-w-md w-full bg-white border border-[#E6DEC8] rounded-2xl p-8 sm:p-10 text-center">
        <div className="flex flex-col items-center mb-7">
          <AcademyLogo size="lg" framed className="mb-4" />
          <h1 className="font-display text-3xl font-bold text-[#173B2A]">
            Administrator Portal
          </h1>
          <p className="text-xs text-[#875A0F] mt-1">{BRAND_NAME}</p>
          <p className="text-xs text-[#68766C] mt-1">{BRAND_TAGLINE}</p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-xs text-left flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1">{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {user ? (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#FDF6E7] border border-[#E5C98B] text-[#7A510C] text-sm text-left flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Access Restricted</p>
                <p className="text-xs mt-1 leading-relaxed">
                  You are signed in as <strong className="break-all">{user.email}</strong>, which
                  is not authorized to manage student enrollments or academy settings.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out &amp; Switch Account
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E6DEC8] text-xs text-[#526056] text-left flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#173B2A] shrink-0 mt-0.5" />
              <span>
                Only verified, authorized administrators may access student records, enrollment
                applications, messages, and academy settings.
              </span>
            </div>

            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="mt-7 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#526056] hover:text-[#173B2A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Public Website
        </button>
      </div>
    </section>
  );
};
