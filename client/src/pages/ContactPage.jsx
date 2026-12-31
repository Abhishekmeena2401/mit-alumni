import { useState } from 'react';
import { MapPin, Mail, Phone, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { CONTACT_INFO } from '../data/siteConfig';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (form.message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSubmitted(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/contact', form);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Could not send message. Please try again later.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-12rem)]">
      <section className="page-banner">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            Contact Us
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Get in Touch with the Association
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Have questions about alumni registration, reunions, mentorship, or association
            initiatives? Reach out using the form below.
          </p>
        </div>
      </section>

      <div className="container-page py-12 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <div className="card p-6 sm:p-8 space-y-6">
            <h2 className="font-serif text-2xl font-semibold text-navy-900">Association Office</h2>
            <div className="space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-navy-900">Address</p>
                  <a
                    href={CONTACT_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 block leading-relaxed hover:text-skyaccent-700 transition-colors"
                  >
                    {CONTACT_INFO.address}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-skyaccent-50 text-skyaccent-700 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-navy-900">Email</p>
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="mt-0.5 block hover:text-skyaccent-700 transition-colors"
                  >
                    {CONTACT_INFO.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-navy-50 text-navy-800 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-navy-900">Mobile</p>
                  {CONTACT_INFO.mobileNumbers.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="block hover:text-skyaccent-700 transition-colors"
                    >
                      {item.display}
                    </a>
                  ))}
                  {CONTACT_INFO.telephoneNumbers.length > 0 && (
                    <>
                      <p className="font-semibold text-navy-900 pt-2">Telephone</p>
                      {CONTACT_INFO.telephoneNumbers.map((item) => (
                        <a
                          key={item.display}
                          href={item.href}
                          className="block hover:text-skyaccent-700 transition-colors"
                        >
                          {item.display}
                        </a>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-navy-900 mb-6">Send a Message</h2>

            {submitted && (
              <div className="mb-6 rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <p>Thank you! Your message has been saved and shared with the association team.</p>
              </div>
            )}

            {serverError && (
              <div className="mb-6 rounded-lg bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{serverError}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="label-field" htmlFor="contact-name">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="First and last name"
                    className="input-field"
                  />
                  {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="label-field" htmlFor="contact-email">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@domain.com"
                    className="input-field"
                  />
                  {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="label-field" htmlFor="contact-subject">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Brief subject of your inquiry"
                  className="input-field"
                />
                {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject}</p>}
              </div>

              <div>
                <label className="label-field" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share details regarding alumni registration, events, or association inquiries."
                  className="input-field"
                />
                {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message}</p>}
              </div>

              <button type="submit" disabled={submitting} className="btn-primary px-6">
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Submit Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
