import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import {
  FacebookIcon,
  InstagramIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from '../components/SocialIcons';
import {
  OFFICIAL_FACEBOOK_URL,
  OFFICIAL_INSTAGRAM_URL,
  OFFICIAL_WHATSAPP_MESSAGE,
  OFFICIAL_WHATSAPP_NUMBER,
  OFFICIAL_YOUTUBE_URL,
  resolveOfficialEmail,
} from '../data/defaults';
import { submitContactMessage } from '../lib/academyService';
import { buildWhatsAppUrl, validateContactForm } from '../lib/validation';
import type { ContactSettings } from '../types/academy';

interface ContactPageProps {
  settings: ContactSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [senderName, setSenderName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const activeEmail = resolveOfficialEmail(settings.email);
  const activeWhatsappNumber = settings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER;
  const whatsappUrl = buildWhatsAppUrl(
    activeWhatsappNumber,
    settings.whatsappMessage || OFFICIAL_WHATSAPP_MESSAGE
  );
  const facebookUrl = settings.facebookUrl || OFFICIAL_FACEBOOK_URL;
  const youtubeUrl = settings.youtubeUrl || OFFICIAL_YOUTUBE_URL;
  const instagramUrl = settings.instagramUrl || OFFICIAL_INSTAGRAM_URL;

  const socialItems = [
    {
      title: 'Follow us on Facebook',
      subtitle: 'Community updates and announcements',
      href: facebookUrl,
      Icon: FacebookIcon,
    },
    {
      title: 'Subscribe to our YouTube channel',
      subtitle: '@AyatPathQuranAcademy',
      href: youtubeUrl,
      Icon: YouTubeIcon,
    },
    {
      title: 'Follow us on Instagram',
      subtitle: '@learn_quran_with_ayatpath',
      href: instagramUrl,
      Icon: InstagramIcon,
    },
    {
      title: 'Chat with us on WhatsApp',
      subtitle: activeWhatsappNumber,
      href: whatsappUrl,
      Icon: WhatsAppIcon,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitted(false);

    const validationErrors = validateContactForm({
      senderName,
      email,
      whatsappNumber,
      subject,
      message,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        senderName,
        email,
        whatsappNumber,
        subject,
        message,
      });
      setSenderName('');
      setEmail('');
      setWhatsappNumber('');
      setSubject('');
      setMessage('');
      setErrors({});
      setSubmitted(true);
    } catch (err) {
      console.error('Contact form submission failed:', err);
      setSubmitError(
        'We were unable to send your message right now. Please try again or reach out via email or WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fade-enter">
      {/* Header */}
      <section className="bg-[#173B2A] text-[#FCFBF7] islamic-lattice-dark border-b border-[#C48E24]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <p className="text-sm font-medium text-[#E8D8B2] mb-3">Contact Us</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight max-w-2xl">
            We Are Here to Help Your Family Begin
          </h1>
          <p className="mt-4 text-base text-[#D9D2C2] leading-relaxed max-w-2xl">
            Have questions about courses, placement, schedules, or tuition? Reach out directly
            and our academy team will be glad to assist.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF7F0] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#E6DEC8] rounded-2xl p-6 sm:p-10">
            <h2 className="font-display text-3xl font-semibold text-[#173B2A] mb-2">
              Send a Message
            </h2>
            <p className="text-sm text-[#526056] mb-7">
              Inquiries are saved securely in Firebase Firestore for review by the academy
              administrator. For direct email correspondence, use the “Send Us an Email” button
              to open your email app.
            </p>

            {submitted && (
              <div
                role="status"
                className="flex items-start gap-3 p-4 mb-6 rounded-xl bg-[#EAF3EE] border border-[#BFD5C7] text-[#173B2A] text-sm"
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>
                  JazakAllah Khair! Your message has been received. Our team will respond as soon
                  as possible.
                </span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 mb-6 rounded-xl bg-[#FDF2F2] border border-[#E5B8B8] text-[#8A2424] text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contactName" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Your Name <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="contactName"
                    type="text"
                    required
                    maxLength={100}
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      setErrors((p) => ({ ...p, senderName: '' }));
                    }}
                    placeholder="Full name"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] focus:bg-white transition-colors ${
                      errors.senderName ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.senderName && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.senderName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Email Address <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="contactEmail"
                    type="email"
                    required
                    maxLength={120}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((p) => ({ ...p, email: '' }));
                    }}
                    placeholder="you@example.com"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] focus:bg-white transition-colors ${
                      errors.email ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-[#8A2424]">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contactWhatsapp" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    WhatsApp Number <span className="text-xs font-normal text-[#68766C]">(optional)</span>
                  </label>
                  <input
                    id="contactWhatsapp"
                    type="tel"
                    maxLength={30}
                    value={whatsappNumber}
                    onChange={(e) => {
                      setWhatsappNumber(e.target.value);
                      setErrors((p) => ({ ...p, whatsappNumber: '' }));
                    }}
                    placeholder="e.g. +44 7700 900077"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] focus:bg-white transition-colors ${
                      errors.whatsappNumber
                        ? 'border-[#C53030]'
                        : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.whatsappNumber && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.whatsappNumber}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contactSubject" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                    Subject <span className="text-[#8A2424]">*</span>
                  </label>
                  <input
                    id="contactSubject"
                    type="text"
                    required
                    maxLength={150}
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      setErrors((p) => ({ ...p, subject: '' }));
                    }}
                    placeholder="e.g. Course Inquiry"
                    className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] focus:bg-white transition-colors ${
                      errors.subject ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                    }`}
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-[#8A2424]">{errors.subject}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contactMessage" className="block text-sm font-medium text-[#1C2921] mb-1.5">
                  Message <span className="text-[#8A2424]">*</span>
                </label>
                <textarea
                  id="contactMessage"
                  rows={5}
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setErrors((p) => ({ ...p, message: '' }));
                  }}
                  placeholder="How can we assist you or your family?"
                  className={`w-full px-4 py-2.5 text-sm rounded-lg border bg-[#FCFBF7] focus:bg-white transition-colors ${
                    errors.message ? 'border-[#C53030]' : 'border-[#D4C8AA] focus:border-[#173B2A]'
                  }`}
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#8A2424]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

          {/* Direct Contact Details */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E6DEC8] rounded-2xl p-7 space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#173B2A]">
                Direct Contact Options
              </h2>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#F2ECDE] text-[#173B2A] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1C2921]">Worldwide Online Academy</p>
                  <p className="text-sm text-[#526056] mt-0.5 leading-relaxed">
                    {settings.academyLocationText}
                  </p>
                </div>
              </div>

              {settings.supportHoursText && (
                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-lg bg-[#F2ECDE] text-[#173B2A] flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#1C2921]">Support Availability</p>
                    <p className="text-sm text-[#526056] mt-0.5">{settings.supportHoursText}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#F2ECDE] text-[#173B2A] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1C2921]">Official Academy Email</p>
                  <a
                    href={`mailto:${activeEmail}`}
                    className="text-sm text-[#173B2A] hover:text-[#875A0F] underline underline-offset-4 break-all"
                  >
                    {activeEmail}
                  </a>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E6DEC8] space-y-3">
                <a
                  href={`mailto:${activeEmail}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FCFBF7] bg-[#173B2A] rounded-lg hover:bg-[#1F4B36] transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Send Us an Email
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#25D366] rounded-lg hover:bg-[#1EBE5D] transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  Chat with us on WhatsApp ({activeWhatsappNumber})
                </a>
              </div>
            </div>

            {/* Dedicated Official Social Media Connection Section */}
            <div className="bg-white border border-[#E6DEC8] rounded-2xl p-7">
              <h2 className="font-display text-2xl font-semibold text-[#173B2A] mb-1.5">
                Connect With Us Online
              </h2>
              <p className="text-xs text-[#68766C] mb-5">
                Follow our official channels to stay updated on classes and Quran reflections.
              </p>
              <div className="space-y-2.5">
                {socialItems.map(({ title, subtitle, href, Icon }) => (
                  <a
                    key={title}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E6DEC8] hover:border-[#C48E24] hover:bg-[#FCFBF7] transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-[#173B2A] text-[#FCFBF7] flex items-center justify-center shrink-0 group-hover:bg-[#1F4B36] transition-colors">
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#173B2A] truncate">
                          {title}
                        </p>
                        <p className="text-xs text-[#68766C] truncate">{subtitle}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#875A0F] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
