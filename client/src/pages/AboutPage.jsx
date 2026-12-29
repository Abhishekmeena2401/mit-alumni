import { Link } from 'react-router-dom';
import { Target, Eye, CheckCircle2, ArrowRight, Users, Calendar, Handshake } from 'lucide-react';
import PresidentPortrait from '../components/PresidentPortrait';
import SectionHeader from '../components/SectionHeader';
import {
  ASSOCIATION_OBJECTIVES,
  PRESIDENT_PROFILE,
  SECRETARY_PROFILE,
  OTHER_MEMBERS,
} from '../data/sampleData';

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Page Banner */}
      <section className="bg-navy-900 text-white py-14 sm:py-16 border-b border-navy-800">
        <div className="container-page space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-300">
            About the Association
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
            Building a Lasting Alumni Community
          </h1>
          <p className="text-slate-200 max-w-2xl leading-relaxed">
            Learn about the mission, vision, objectives, and leadership guiding the MIT Alumni
            Association at Malwa Institute of Technology, Indore.
          </p>
        </div>
      </section>

      {/* Overview */}
      <section className="py-16">
        <div className="container-page grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-skyaccent-600">
              Our Heritage
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
              Malwa Institute of Technology, Indore
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Established in 2004, Malwa Institute of Technology (MIT), Indore has prepared students
              across engineering disciplines including Computer Science, Information Technology,
              Artificial Intelligence & Machine Learning, Electronics & Communication, Electrical &
              Electronics, Mechanical, Civil, and Automobile Engineering.
            </p>
            <p className="text-slate-600 leading-relaxed">
              The MIT Alumni Association serves as a bridge between graduates and the institution—
              celebrating shared memories while creating structured pathways for mentorship,
              networking, and collaborative growth.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-200 shadow-card bg-slate-100">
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
      <section className="py-16 bg-slate-50 border-y border-slate-200/80">
        <div className="container-page grid md:grid-cols-2 gap-6">
          <div className="card p-8 space-y-4">
            <div className="w-11 h-11 rounded-lg bg-navy-50 text-navy-800 flex items-center justify-center">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-navy-900">Our Mission</h2>
            <p className="text-slate-600 leading-relaxed">
              To maintain a verified, welcoming, and active alumni network that strengthens ties
              among graduates, supports current students through mentorship and knowledge sharing,
              and contributes positively to the MIT Indore community.
            </p>
          </div>

          <div className="card p-8 space-y-4">
            <div className="w-11 h-11 rounded-lg bg-skyaccent-50 text-skyaccent-700 flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-navy-900">Our Vision</h2>
            <p className="text-slate-600 leading-relaxed">
              To build an enduring ecosystem where every MIT Indore alumnus feels connected to
              their alma mater and empowered to inspire the next generation of engineers, leaders,
              and entrepreneurs.
            </p>
          </div>
        </div>
      </section>

      {/* Objectives */}
      <section className="py-16">
        <div className="container-page">
          <SectionHeader
            eyebrow="Key Goals"
            title="Objectives of the Association"
            description="Key objectives guiding the MIT Alumni Association community in Indore."
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ASSOCIATION_OBJECTIVES.map((obj) => (
              <div key={obj.title} className="card p-6 space-y-2.5">
                <CheckCircle2 className="w-5 h-5 text-skyaccent-600" />
                <h3 className="font-serif text-lg font-semibold text-navy-900">{obj.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{obj.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership & President's Message */}
      <section id="leadership" className="py-16 bg-slate-50 border-y border-slate-200/80 scroll-mt-24">
        <div className="container-page space-y-12">
          <div>
            <SectionHeader
              eyebrow="Leadership"
              title="President’s Message"
              description="Editable leadership profile — update confirmed details in client/src/data/sampleData.js."
            />

            <div className="card p-6 sm:p-10 grid md:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="md:col-span-4 flex flex-col items-center">
                <PresidentPortrait />
              </div>
              <div className="md:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="badge-navy">Association Leadership</span>
                  {PRESIDENT_PROFILE.isDraft && <span className="badge-sample">Editable Details</span>}
                </div>
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
                    {PRESIDENT_PROFILE.name}
                  </h3>
                  <p className="text-skyaccent-700 font-medium mt-1">{PRESIDENT_PROFILE.role}</p>
                </div>
                {PRESIDENT_PROFILE.bioParagraphs.map((para, idx) => (
                  <p key={idx} className="text-slate-600 leading-relaxed">
                    {para}
                  </p>
                ))}
                <blockquote className="border-l-4 border-skyaccent-500 bg-skyaccent-50/70 rounded-r-lg px-5 py-4 text-navy-900 italic leading-relaxed">
                  “{PRESIDENT_PROFILE.message}”
                </blockquote>
              </div>
            </div>
          </div>

          {/* Secretary's Message */}
          <div id="secretary" className="scroll-mt-24">
            <SectionHeader eyebrow="Leadership" title="Secretary’s Message" />

            <div className="card p-6 sm:p-10 grid md:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="md:col-span-4 flex flex-col items-center">
                {SECRETARY_PROFILE.photoUrl ? (
                  <img
                    src={SECRETARY_PROFILE.photoUrl}
                    alt={SECRETARY_PROFILE.name}
                    className="w-full aspect-[4/5] max-w-xs rounded-xl object-cover object-top shadow-md border border-slate-200"
                  />
                ) : (
                  <div className="w-full aspect-[4/5] max-w-xs rounded-xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white flex flex-col items-center justify-center text-center border border-navy-700 shadow-md p-6">
                    <div className="w-24 h-24 rounded-full bg-white/10 border border-white/25 flex items-center justify-center font-serif font-semibold text-3xl text-white mb-3">
                      {SECRETARY_PROFILE.initials}
                    </div>
                    <p className="font-serif font-semibold text-base leading-tight">
                      Photograph Placeholder
                    </p>
                    <p className="text-xs text-skyaccent-200 mt-1">Secretary</p>
                  </div>
                )}
              </div>
              <div className="md:col-span-8 space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="badge-navy">Office Bearer</span>
                  <span className="badge-sample">To Be Confirmed</span>
                </div>
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-navy-900">
                    {SECRETARY_PROFILE.name}
                  </h3>
                  <p className="text-skyaccent-700 font-medium mt-1">{SECRETARY_PROFILE.role}</p>
                </div>
                <p className="text-slate-600 leading-relaxed">{SECRETARY_PROFILE.introduction}</p>
                <blockquote className="border-l-4 border-skyaccent-500 bg-skyaccent-50/70 rounded-r-lg px-5 py-4 text-navy-900 italic leading-relaxed">
                  “{SECRETARY_PROFILE.message}”
                </blockquote>
              </div>
            </div>
          </div>

          {/* Other Members / Office Bearers */}
          <div id="members" className="scroll-mt-24">
            <SectionHeader
              eyebrow="Committee"
              title="Other Office Bearers & Members"
              description="Editable placeholders for association committee members. Confirmed names, photographs, and designations will be updated once provided."
            />

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {OTHER_MEMBERS.map((member) => (
                <div key={member.id} className="card p-6 text-center flex flex-col items-center">
                  {member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className="w-24 h-24 rounded-full object-cover object-top border border-slate-200 mb-4"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-navy-50 border border-navy-100 flex items-center justify-center font-serif text-2xl font-semibold text-navy-800 mb-4">
                      {member.initials}
                    </div>
                  )}
                  <span className="badge-sample mb-2">Editable</span>
                  <h3 className="font-serif text-base font-semibold text-navy-900">
                    {member.name}
                  </h3>
                  <p className="text-xs font-medium text-skyaccent-700 mt-1">
                    {member.designation}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{member.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Association Activities */}
      <section className="py-16">
        <div className="container-page">
          <SectionHeader
            eyebrow="What We Do"
            title="Association Activities"
          />
          <div className="grid md:grid-cols-3 gap-6">
            <div className="card p-6 space-y-3">
              <Calendar className="w-6 h-6 text-skyaccent-600" />
              <h3 className="font-serif text-lg font-semibold text-navy-900">Annual Reunions</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Campus gatherings such as the December 2026 “Connecting Forever” Alumni Meet that
                bring multiple batches back to Indore.
              </p>
            </div>
            <div className="card p-6 space-y-3">
              <Handshake className="w-6 h-6 text-skyaccent-600" />
              <h3 className="font-serif text-lg font-semibold text-navy-900">Mentorship Circles</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                One-on-one and group guidance connecting verified alumni mentors with current
                students exploring engineering and startup careers.
              </p>
            </div>
            <div className="card p-6 space-y-3">
              <Users className="w-6 h-6 text-skyaccent-600" />
              <h3 className="font-serif text-lg font-semibold text-navy-900">Verified Networking</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                A moderated directory enabling alumni across cohorts to discover peers by
                department, graduation year, company, and role.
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
