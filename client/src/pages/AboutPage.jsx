import { Link } from 'react-router-dom';
import {
  Target,
  Eye,
  CheckCircle2,
  ArrowRight,
  Users,
  Calendar,
  Handshake,
  Globe,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
} from 'lucide-react';
import PresidentPortrait from '../components/PresidentPortrait';
import SectionHeader from '../components/SectionHeader';
import {
  ASSOCIATION_OBJECTIVES,
  PRESIDENT_PROFILE,
  SECRETARY_PROFILE,
  OTHER_MEMBERS,
} from '../data/sampleData';
import { SITE_BRAND } from '../data/siteConfig';

const PRESIDENT_SOCIAL_ICONS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'twitter', label: 'Twitter / X', Icon: Twitter },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'website', label: 'Personal Website', Icon: Globe },
];

export default function AboutPage() {
  const presidentSocials = PRESIDENT_SOCIAL_ICONS.filter(
    ({ key }) => Boolean(PRESIDENT_PROFILE.socialLinks?.[key])
  );

  return (
    <div className="bg-[#f8fbff]">
      {/* Page Banner */}
      <section className="page-banner">
        <div className="container-page space-y-3 relative">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-100">
            About {SITE_BRAND.shortName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Building a Lasting Alumni Community
          </h1>
          <p className="text-sky-50 max-w-2xl leading-relaxed">
            Learn about the mission, vision, objectives, and leadership guiding{' '}
            {SITE_BRAND.shortName} ({SITE_BRAND.subtitle}) at Malwa Institute of Technology, Indore.
          </p>
        </div>
      </section>

      {/* Overview */}
      <section className="py-16 bg-white">
        <div className="container-page grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Our Heritage
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
              Malwa Institute of Technology, Indore
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Established in 2004, Malwa Institute of Technology (MIT), Indore has prepared students
              across engineering disciplines including Computer Science, Information Technology,
              Artificial Intelligence & Machine Learning, Electronics & Communication, Electrical &
              Electronics, Mechanical, Civil, and Automobile Engineering.
            </p>
            <p className="text-slate-600 leading-relaxed">
              {SITE_BRAND.shortName} ({SITE_BRAND.fullForm}) serves as a bridge between graduates
              and the institution—celebrating shared memories while creating structured pathways for
              mentorship, startups, jobs, referrals, and collaborative growth.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-blue-100 shadow-card bg-blue-50">
              <img
                src="/assets/hero/campus-main.webp"
                alt="Malwa Institute of Technology Campus Building"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-[#f8fbff] border-y border-blue-100">
        <div className="container-page grid md:grid-cols-2 gap-6">
          <div className="card p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white flex items-center justify-center shadow-sm">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">Our Mission</h2>
            <p className="text-slate-600 leading-relaxed">
              {PRESIDENT_PROFILE.mission}
            </p>
          </div>

          <div className="card p-8 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-sm">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">Our Vision</h2>
            <p className="text-slate-600 leading-relaxed">
              {PRESIDENT_PROFILE.vision}
            </p>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section className="py-16 bg-white">
        <div className="container-page">
          <SectionHeader
            eyebrow="Key Goals"
            title="Objectives of the Association"
            description="Key objectives guiding the MITRA alumni community in Indore."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ASSOCIATION_OBJECTIVES.map((obj) => (
              <div key={obj.title} className="card card-hover p-6 space-y-2.5 bg-gradient-to-b from-white to-blue-50/30">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
                <h3 className="font-display text-lg font-bold text-navy-900">{obj.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{obj.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & President's Message */}
      <section id="leadership" className="py-16 bg-[#f8fbff] border-y border-blue-100 scroll-mt-24">
        <div className="container-page space-y-12">
          <div>
            <SectionHeader
              eyebrow="Leadership"
              title="President’s Message"
              description="Meet the leadership guiding MITRA — MIT Indore Reconnect & Association."
            />

            <div className="card p-6 sm:p-10 grid md:grid-cols-12 gap-8 lg:gap-12 items-start bg-gradient-to-br from-white via-white to-sky-50/60">
              <div className="md:col-span-4 flex flex-col items-center">
                <PresidentPortrait />
                {presidentSocials.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    {presidentSocials.map(({ key, label, Icon }) => (
                      <a
                        key={key}
                        href={PRESIDENT_PROFILE.socialLinks[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${PRESIDENT_PROFILE.name} on ${label}`}
                        className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors"
                      >
                        <Icon className="w-4 h-4" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <div className="md:col-span-8 space-y-5">
                <span className="badge-navy">Association Leadership</span>
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900">
                    {PRESIDENT_PROFILE.name}
                  </h3>
                  <p className="text-blue-700 font-semibold mt-1">{PRESIDENT_PROFILE.role}</p>
                </div>
                {PRESIDENT_PROFILE.bioParagraphs.map((para, idx) => (
                  <p key={idx} className="text-slate-600 leading-relaxed">
                    {para}
                  </p>
                ))}
                <blockquote className="border-l-4 border-blue-500 bg-blue-50/70 rounded-r-xl px-5 py-4 text-navy-900 italic leading-relaxed">
                  “{PRESIDENT_PROFILE.message}”
                </blockquote>

                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div className="rounded-xl bg-white border border-blue-100 p-4 space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Vision for MITRA
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {PRESIDENT_PROFILE.vision}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-blue-100 p-4 space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
                      Mission
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {PRESIDENT_PROFILE.mission}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Secretary */}
          <div id="secretary" className="scroll-mt-24">
            <SectionHeader
              eyebrow="Leadership"
              title={SECRETARY_PROFILE.message ? 'Secretary’s Message' : 'Secretary'}
            />
            <div className="card p-6 sm:p-10 grid md:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="md:col-span-4 flex flex-col items-center">
                {SECRETARY_PROFILE.photoUrl ? (
                  <img
                    src={SECRETARY_PROFILE.photoUrl}
                    alt={SECRETARY_PROFILE.name}
                    className="w-full aspect-[4/5] max-w-xs rounded-2xl object-cover object-top shadow-md border border-blue-100"
                  />
                ) : (
                  <div className="w-full aspect-[4/5] max-w-xs rounded-2xl bg-gradient-to-br from-sky-600 to-blue-700 text-white flex flex-col items-center justify-center text-center shadow-md p-6">
                    <div className="w-24 h-24 rounded-full bg-white/15 border-2 border-white/35 flex items-center justify-center font-display font-bold text-3xl text-white mb-3">
                      {SECRETARY_PROFILE.initials}
                    </div>
                    <p className="font-display font-semibold text-base leading-tight">
                      {SECRETARY_PROFILE.isDraft ? 'Photograph Placeholder' : SECRETARY_PROFILE.name}
                    </p>
                    <p className="text-xs text-sky-100 mt-1">Secretary</p>
                  </div>
                )}
              </div>
              <div className="md:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="badge-navy">Office Bearer</span>
                  {SECRETARY_PROFILE.isDraft && (
                    <span className="badge-sample">To Be Confirmed</span>
                  )}
                </div>
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                    {SECRETARY_PROFILE.name}
                  </h3>
                  <p className="text-blue-700 font-semibold mt-1">{SECRETARY_PROFILE.role}</p>
                </div>
                <p className="text-slate-600 leading-relaxed">{SECRETARY_PROFILE.introduction}</p>
                {SECRETARY_PROFILE.highlights?.length > 0 && (
                  <ul className="space-y-2.5">
                    {SECRETARY_PROFILE.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-slate-600 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {SECRETARY_PROFILE.message && (
                  <blockquote className="border-l-4 border-sky-500 bg-sky-50/70 rounded-r-xl px-5 py-4 text-navy-900 italic leading-relaxed">
                    “{SECRETARY_PROFILE.message}”
                  </blockquote>
                )}
              </div>
            </div>
          </div>

          {/* Committee Members */}
          <div id="members" className="scroll-mt-24">
            <SectionHeader
              eyebrow="Committee"
              title="Other Office Bearers & Members"
              description="Office bearers and committee members of the MITRA alumni association."
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {OTHER_MEMBERS.map((member) => (
                <div key={member.id} className="card p-6 text-center flex flex-col items-center">
                  {member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className="w-24 h-24 rounded-full object-cover object-top border border-blue-100 mb-4"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display text-2xl font-bold text-blue-700 mb-4">
                      {member.initials}
                    </div>
                  )}
                  <h3 className="font-display text-base font-bold text-navy-900">{member.name}</h3>
                  <p className="text-xs font-semibold text-blue-700 mt-1">{member.designation}</p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{member.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Association Activities */}
      <section className="py-16 bg-white">
        <div className="container-page">
          <SectionHeader eyebrow="What We Do" title="Association Activities" />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card p-6 space-y-3">
              <Calendar className="w-6 h-6 text-blue-600" />
              <h3 className="font-display text-lg font-bold text-navy-900">Annual Reunions</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Campus gatherings such as the December 2026 “Connecting Forever” Alumni Meet that
                bring multiple batches back to Indore.
              </p>
            </div>
            <div className="card p-6 space-y-3">
              <Handshake className="w-6 h-6 text-blue-600" />
              <h3 className="font-display text-lg font-bold text-navy-900">Mentorship Circles</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                One-on-one and group guidance connecting verified alumni mentors with current
                students exploring engineering and startup careers.
              </p>
            </div>
            <div className="card p-6 space-y-3">
              <Users className="w-6 h-6 text-blue-600" />
              <h3 className="font-display text-lg font-bold text-navy-900">Verified Networking</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                A moderated directory enabling alumni across cohorts to discover peers by
                department, graduation year, city, occupation, company, and role.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/signup" className="btn-primary">
              Join the Association
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="btn-outline">
              Contact the Committee
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
