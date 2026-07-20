import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { contactNumbers, teamInfo } from './data/teamInfo';

import bannerLogo from '../Banner.png';
import tedxniitInstaPreview from '../tedxniitinsta.jpeg';
import tedxniitWebsitePreview from '../tedxniitwebsite.jpeg';

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  enrollmentNumber: '',
};

const usefulLinks = [
  {
    name: 'TED',
    url: 'https://www.ted.com',
    description: 'The main TED platform for talks, ideas, and events.',
    image: 'teddotcom.png',
  },
  {
    name: 'TEDxNIIT',
    url: 'https://tedxniituniversity.co.in/',
    description: 'The official TEDxNIIT website for event information and updates.',
    image: tedxniitWebsitePreview,
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/tedxniituniversity/',
    description: 'The official Instagram page for photos, posters, and announcements.',
    image: tedxniitInstaPreview,
  },
];

const aboutBlocks = [
  {
    title: 'What is TEDx?',
    body: 'TEDx is a locally organized version of TED where communities share ideas worth spreading in a focused, live format.',
  },
  {
    title: 'What is TEDxNIIT?',
    body: 'TEDxNIIT is the campus event run by students and faculty support at NIIT, built around talks, performances, and a strong stage experience.',
  },
  {
    title: 'Why volunteers?',
    body: 'Volunteers keep the event smooth behind the scenes. They help with hospitality, logistics, media, stage support, and audience flow.',
  },
  {
    title: 'History and spirit',
    body: 'TEDx events follow the TED license and are shaped by local teams. The result is a community-led event with a global format and a campus voice.',
  },
];

function Navbar() {
  const location = useLocation();

  return (
    <header className="topbar">
      <Link className="brand" to="/about" aria-label="TEDxNIIT home">
        <img className="brand-logo" src={bannerLogo} alt="TEDxNIIT logo" />
      </Link>

      <nav className="nav-links" aria-label="Primary navigation">
        <Link className={location.pathname === '/about' ? 'nav-link active' : 'nav-link'} to="/about">
          About
        </Link>
        <span className="nav-divider" aria-hidden="true" />
        <Link className={location.pathname === '/registration' ? 'nav-link active' : 'nav-link'} to="/registration">
          Registration
        </Link>
      </nav>
    </header>
  );
}

function UsefulLinksSection() {
  return (
    <section className="content-section" id="links">
      <div className="section-heading compact-only">
        <h2>Important links</h2>
      </div>

      <div className="link-grid">
        {usefulLinks.map((link) => (
          <a key={link.url} className="link-card" href={link.url} target="_blank" rel="noreferrer">
            <div className="link-image-wrap">
              <img className="link-image" src={link.image} alt={`${link.name} preview`} loading="lazy" />
            </div>
            <div className="link-copy">
              <strong>{link.name}</strong>
              <p>{link.description}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function AboutPage() {
  return (
    <section className="about-page">
      <div className="about-grid about-grid-compact">
        {aboutBlocks.map((block) => (
          <article key={block.title} className="info-card">
            <h3>{block.title}</h3>
            <p>{block.body}</p>
          </article>
        ))}
      </div>

      <UsefulLinksSection />
    </section>
  );
}

function RegistrationSection() {
  const [form, setForm] = useState(initialForm);
  const [selectedTeams, setSelectedTeams] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function toggleTeam(teamId) {
    setSelectedTeams((current) =>
      current.includes(teamId) ? current.filter((existingId) => existingId !== teamId) : [...current, teamId],
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!selectedTeams.length) {
      setError('Please select at least one team to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          selectedTeams,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || 'Unable to submit the form right now.');
      }

      setMessage(payload.message);
      setForm(initialForm);
      setSelectedTeams([]);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="registration-page">
      <div className="registration-frame">
        <section className="hero-banner">
          <h1>
            Apply now to be a volunteer for
            <br />
            <span>TEDx</span>NIITUniversity 2027!
          </h1>
        </section>

        <form className="registration-form-card" onSubmit={handleSubmit}>
          <section className="form-panel">
            <h2>Personal Details</h2>

            <div className="field-grid">
              <label className="field">
                <span>Name</span>
                <input name="fullName" value={form.fullName} onChange={updateField} placeholder="Your IRL name" required />
              </label>

              <label className="field">
                <span>Email</span>
                <input
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="gamerboy@hotmail.com"
                  type="email"
                  required
                />
              </label>

              <label className="field">
                <span>Ph No</span>
                <input name="phone" value={form.phone} onChange={updateField} placeholder="Recharge hona chahiye" type="tel" required />
              </label>

              <label className="field">
                <span>Enrollment no</span>
                <input
                  name="enrollmentNumber"
                  value={form.enrollmentNumber}
                  onChange={updateField}
                  placeholder="no, its not case sensitive"
                  required
                />
              </label>
            </div>
          </section>

          <section className="team-panel">
            <h2>Which teams do you want to join?</h2>

            <div className="team-list">
              {teamInfo.map((team) => {
                const isChecked = selectedTeams.includes(team.id);

                return (
                  <label key={team.id} className={`team-row ${isChecked ? 'selected' : ''}`}>
                    <input type="checkbox" checked={isChecked} onChange={() => toggleTeam(team.id)} />
                    <div className="team-copy">
                      <strong>{team.label}</strong>
                      {team.summary ? <p>{team.summary}</p> : null}
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {error ? <p className="form-alert error">{error}</p> : null}
          {message ? <p className="form-alert success">{message}</p> : null}

          <button className="submit-button" disabled={submitting} type="submit">
            {submitting ? 'Submitting...' : 'Submit Volunteer Application'}
          </button>

          <p className="registration-help">
            Contact us at {contactNumbers.primary} for support (only if it&apos;s genuine, otherwise just google it)
          </p>
        </form>
      </div>
    </section>
  );
}

function Shell() {
  return (
    <div className="app-shell" id="top">
      <div className="ambient ambient-a" />
      <div className="ambient ambient-b" />
      <Navbar />

      <main className="page-wrap">
        <Routes>
          <Route path="/about" element={<AboutPage />} />
          <Route path="/registration" element={<RegistrationSection />} />
          <Route path="/" element={<Navigate to="/about" replace />} />
          <Route path="*" element={<Navigate to="/about" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return <Shell />;
}
