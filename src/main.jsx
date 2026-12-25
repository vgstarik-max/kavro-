import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AccountOverlay, AdminModelsLauncher, AdminModelsOverlay, AdminOverlay, GoogleAuth, GoogleMark } from './auth.jsx'
import { supabase, supabaseConfigured } from './lib/supabase'
import './styles.css'
import './models.css'

const services = [
  { number: '01', title: 'Fashion & Editorial', text: 'Fashion photography, magazine editorials, designer collections and creative photoshoots.', className: 'service-feature' },
  { number: '02', title: 'Commercial Modeling', text: 'Modeling for brands, product advertising, lifestyle campaigns and promotional materials.' },
  { number: '03', title: 'Advertising Campaigns', text: 'Models for digital, print and outdoor advertising campaigns across various industries.' },
  { number: '04', title: 'E-commerce & Catalog', text: 'Product photography, online store catalogs, clothing presentations and e-commerce content.' },
  { number: '05', title: 'Runway & Events', text: 'Runway shows, fashion presentations, brand events and promotional appearances.' },
  { number: '06', title: 'Influencer & Social Media', text: 'Brand collaborations, sponsored content, social media campaigns and ambassador partnerships.' },
]

const models = [
  { id: 'luca-rossi', name: 'Luca Rossi', age: 24, gender: 'Male', height: '185 cm', bust: '96 cm', waist: '78 cm', hips: '94 cm', shoe: '43 EU', hair: 'Brown', eyes: 'Blue', location: 'Italy / Milan', languages: 'English, Italian, German', categories: 'Fashion, Commercial', experience: 'Experienced', visual: 'model-visual-one' },
  { id: 'mila-hart', name: 'Mila Hart', age: 22, gender: 'Female', height: '178 cm', bust: '84 cm', waist: '61 cm', hips: '89 cm', shoe: '39 EU', hair: 'Blonde', eyes: 'Green', location: 'Germany / Berlin', languages: 'English, German', categories: 'Editorial, Fashion', experience: 'Beginner', visual: 'model-visual-two' },
  { id: 'noah-klein', name: 'Noah Klein', age: 27, gender: 'Male', height: '188 cm', bust: '101 cm', waist: '82 cm', hips: '98 cm', shoe: '44 EU', hair: 'Dark Brown', eyes: 'Brown', location: 'France / Paris', languages: 'English, French, German', categories: 'Commercial, Runway', experience: 'Experienced', visual: 'model-visual-three' },
  { id: 'elena-moreau', name: 'Elena Moreau', age: 25, gender: 'Female', height: '180 cm', bust: '86 cm', waist: '63 cm', hips: '91 cm', shoe: '40 EU', hair: 'Dark Brown', eyes: 'Hazel', location: 'Spain / Barcelona', languages: 'English, Spanish, French', categories: 'Commercial, E-commerce', experience: 'Experienced', visual: 'model-visual-four' },
  { id: 'theo-meyer', name: 'Theo Meyer', age: 21, gender: 'Male', height: '183 cm', bust: '94 cm', waist: '76 cm', hips: '92 cm', shoe: '42 EU', hair: 'Light Brown', eyes: 'Grey', location: 'Austria / Vienna', languages: 'English, German', categories: 'Editorial, E-commerce', experience: 'Beginner', visual: 'model-visual-five' },
  { id: 'ines-larsson', name: 'Ines Larsson', age: 23, gender: 'Female', height: '176 cm', bust: '82 cm', waist: '60 cm', hips: '88 cm', shoe: '38 EU', hair: 'Auburn', eyes: 'Blue', location: 'Sweden / Stockholm', languages: 'English, Swedish, German', categories: 'Fashion, Influencer', experience: 'Beginner', visual: 'model-visual-six' },
]

function normalizeModel(row, fallbackIndex = 0) {
  return {
    id: row.id || row.slug || `model-${fallbackIndex}`,
    name: row.full_name || row.name || 'KAVRO Model',
    age: row.age || 21,
    gender: row.gender || 'Other',
    height: row.height || '—',
    bust: row.bust_chest || row.bust || '—',
    waist: row.waist || '—',
    hips: row.hips || '—',
    shoe: row.shoe_size || row.shoe || '—',
    hair: row.hair_color || row.hair || '—',
    eyes: row.eye_color || row.eyes || '—',
    location: row.location || 'Europe',
    languages: row.languages || 'English',
    categories: row.categories || 'Fashion, Commercial',
    experience: row.experience || 'Beginner',
    photoUrl: row.photo_url || '',
    visual: row.visual || `model-visual-${(fallbackIndex % 6) + 1}`,
  }
}

function useModelRoster() {
  const [roster, setRoster] = useState(models)
  useEffect(() => {
    if (!supabaseConfigured) return undefined
    let active = true
    supabase.from('models').select('*').eq('is_active', true).order('display_order', { ascending: true }).then(({ data }) => {
      if (active && data?.length) setRoster(data.map(normalizeModel))
    })
    return () => { active = false }
  }, [])
  return roster
}

function modelPhotoStyle(model) {
  if (!model.photoUrl) return undefined
  const safeUrl = String(model.photoUrl).replace(/"/g, '%22')
  return { backgroundImage: `linear-gradient(160deg, rgba(16, 22, 16, .08), rgba(8, 12, 9, .72)), url("${safeUrl}")` }
}

function Arrow({ diagonal = false }) {
  return <span className={diagonal ? 'arrow arrow-diagonal' : 'arrow'}>↗</span>
}

function Logo() {
  function goHome(event) { event.preventDefault(); if (window.location.hash === '#model-directory') window.location.hash = ''; else { window.location.hash = 'top'; window.scrollTo({ top: 0, behavior: 'smooth' }) } }
  return <a className="logo" href="#top" onClick={goHome} aria-label="Kavro Agency home"><img className="site-logo" src="/kavro-logo.svg" alt="KAVRO Agency" /></a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState(null)
  useEffect(() => {
    if (!supabaseConfigured) return undefined
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) setSession(data.session) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])
  function openLogin(event) { event.preventDefault(); setOpen(false); sessionStorage.setItem('kavro-auth-intent', 'account'); window.location.hash = 'login' }
  const accountLabel = session ? 'Google connected' : 'Sign in with Google'
  return <header className="site-header">
    <div className="header-inner">
      <Logo />
      <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
        <a href="#about" onClick={() => setOpen(false)}>About</a>
        <a href="#services" onClick={() => setOpen(false)}>Services</a>
        <a href="#studio" onClick={() => setOpen(false)}>Studio</a>
        <a href="#info" onClick={() => setOpen(false)}>Info</a>
        <a href="#models" onClick={() => setOpen(false)}>Models</a>
        <a className={session ? 'mobile-login is-authenticated' : 'mobile-login'} href="#login" onClick={openLogin}><span className={session ? 'google-status is-active' : 'google-status'}><GoogleMark /></span>{accountLabel} <Arrow /></a>
      </nav>
      <a className={session ? 'header-login is-authenticated' : 'header-login'} href="#login" onClick={openLogin}><span className={session ? 'google-status is-active' : 'google-status'}><GoogleMark /></span>{accountLabel} <Arrow /></a>
      <a className="header-cta" href="#contact">Let&apos;s talk <Arrow /></a>
      <button className={open ? 'menu-toggle is-open' : 'menu-toggle'} onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}><span /><span /></button>
    </div>
  </header>
}

function Reveal({ children, className = '' }) {
  return <div className={`reveal ${className}`}>{children}</div>
}

function HeroArt() {
  return <div className="hero-art" aria-label="Abstract Kavro visual">
    <div className="hero-grid" />
    <div className="hero-orbit orbit-one" />
    <div className="hero-orbit orbit-two" />
    <div className="hero-orb"><span>KA</span></div>
    <div className="hero-art-label label-top">KAVRO / 01 — DIGITAL STUDIO</div>
    <div className="hero-art-label label-bottom">MAKE IT MATTER <span>↗</span></div>
  </div>
}

function Hero() {
  return <section className="hero" id="top">
    <div className="container hero-layout">
      <div className="hero-copy">
        <Reveal><p className="eyebrow">Independent digital agency <span className="eyebrow-dot" /></p></Reveal>
        <Reveal><h1>Digital with <em>direction.</em></h1></Reveal>
        <Reveal><p className="hero-lede">We build brands, websites and digital experiences for people making the next thing matter.</p></Reveal>
        <Reveal><div className="hero-actions"><a className="button button-light" href="#contact">Start a project <Arrow /></a><a className="text-link" href="#info">How it works <Arrow /></a></div></Reveal>
      </div>
      <Reveal className="hero-art-wrap"><HeroArt /></Reveal>
    </div>
    <div className="container hero-foot"><span>Based everywhere / working with intent</span><span className="scroll-note">Scroll to explore <span className="scroll-line" /></span></div>
  </section>
}

function About() {
  return <section className="section about" id="about"><div className="container about-grid">
    <Reveal><p className="section-kicker">A small studio with a wide lens</p></Reveal>
        <Reveal><div className="about-copy"><h2>Good work has a <em>feeling</em> before it has a format.</h2><p>We are Kavro — a focused digital agency for ambitious founders, teams and brands. We bring strategy, craft and just enough friction to make something people notice.</p><a className="text-link" href="#contact">Get to know us <Arrow /></a></div></Reveal>
    <Reveal className="about-note"><span>Our belief</span><strong>Clarity is a creative advantage.</strong></Reveal>
  </div></section>
}

function Services() {
  return <section className="section services" id="services"><div className="container"><Reveal><div className="section-heading"><p className="section-kicker">What we do</p><h2>From first thought<br /><em>to lasting impression.</em></h2></div></Reveal><div className="services-grid">{services.map((service, i) => <Reveal key={service.number} className={service.className}><article className="service-item"><div className="service-top"><span>{service.number}</span><Arrow /></div><h3>{service.title}</h3><p>{service.text}</p><span className="service-rule" /></article></Reveal>)}</div></div></section>
}

function EuropeMap() {
  return <div className="europe-map" aria-label="KAVRO works across Europe">
    <img className="europe-map-image" src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/European_Union_Locator_Map.svg/960px-European_Union_Locator_Map.svg.png" alt="Map of the 27 European Union member states" loading="lazy" />
    <span className="europe-map-label europe-map-label-top">ONLINE AGENCY / EUROPE</span>
    <span className="europe-map-label europe-map-label-bottom">27 EU MEMBER STATES</span>
    <span className="europe-map-credit">Map: Qbox673 / CC BY-SA 4.0</span>
  </div>
}

function Studio() {
  return <section className="section studio" id="studio"><div className="container studio-grid"><Reveal><div className="studio-copy"><p className="section-kicker">Online model agency</p><h2>Working across<br /><em>Europe.</em></h2><p>KAVRO connects models, brands and creative teams across Europe through one digital platform — wherever new talent and ambitious projects meet.</p><a className="text-link" href="#contact">Start a conversation <Arrow /></a></div></Reveal><Reveal className="studio-visual"><EuropeMap /></Reveal></div></section>
}

function Info() {
  const bookingTypes = [['Commercial & Advertising', 'Models for advertising campaigns, promotional materials, brand commercials and marketing projects.'], ['Fashion & Editorial', 'Models for fashion magazines, editorial photography, designer collections and creative fashion projects.'], ['E-commerce & Product Modeling', 'Models for online stores, product photography, catalogues and clothing presentations.'], ['Brand Representation', 'Find a model to represent your brand, become its ambassador or join a long-term promotional collaboration.'], ['Events & Runway', 'Models for fashion shows, exhibitions, presentations, launches and other public events.'], ['Photoshoots & Creative Projects', 'Models for professional photography, artistic projects, portfolios and independent productions.'], ['Long-Term Representation', 'Looking for a regular collaboration? Explore ongoing work and exclusive representation arrangements.']]
  const bookingSteps = ['Explore Our Portfolio — Browse available models and find the right match for your project.', 'Choose a Model — Review their portfolio, measurements and professional profile.', 'Submit a Request — Tell us about your project, preferred model, dates, location and collaboration type.', 'Get a Response — Our team will review your request and contact you about availability and conditions.', 'Confirm the Collaboration — Finalize the details and arrange your booking.']
  const applicationSteps = ['Submit Your Application — Complete the online form and upload your photographs.', 'Application Review — Our team will review your information, appearance and potential.', 'Personal Contact — Selected applicants will be contacted for further communication and possible additional materials.', 'Join KAVRO — If accepted, your profile may be added to our model portfolio and considered for suitable opportunities.']
  return <section className="section info" id="info"><div className="container info-shell"><Reveal><div className="info-intro"><p className="section-kicker">Online model agency · Europe</p><h2>Everything starts<br /><em>here.</em></h2><p>KAVRO is an online model agency connecting emerging talent with brands, photographers and businesses across Europe.</p><div className="snake-art" aria-hidden="true"><svg viewBox="0 0 240 150" role="presentation"><path d="M12 122 C36 58 52 55 71 97 S111 144 124 83 S158 13 180 57 S211 126 229 27" /><path className="snake-detail" d="M16 123 C40 66 55 64 70 98" /></svg><span>KEEP MOVING</span></div></div></Reveal><div className="info-blocks"><Reveal><article className="info-block"><div className="info-block-heading"><span>01</span><div><p className="section-kicker">For brands & creatives</p><h3>How to book a model</h3></div></div><p className="info-lede">KAVRO offers access to models for a wide range of projects and professional collaborations. Choose the type of collaboration that suits your needs.</p><div className="booking-types">{bookingTypes.map(([title, text]) => <div className="booking-type" key={title}><h4>{title}</h4><p>{text}</p></div>)}</div><div className="info-process"><p className="section-kicker">How it works</p>{bookingSteps.map((step, index) => <p key={step}><b>{index + 1}</b>{step}</p>)}</div><a className="text-link" href="#contact">Find your talent with KAVRO <Arrow /></a></article></Reveal><Reveal><article className="info-block"><div className="info-block-heading"><span>02</span><div><p className="section-kicker">For new faces</p><h3>Become a model</h3></div></div><p className="info-lede">Interested in becoming a model? KAVRO welcomes applications from aspiring and experienced models across Europe. Professional experience or an existing portfolio is not required — we look for individuality, natural appearance and potential.</p><div className="requirements-grid"><div><p className="section-kicker">Application requirements</p><h4>Personal information</h4><ul><li>Full name</li><li>Date of birth</li><li>Country and city of residence</li><li>Contact email and phone number</li></ul><h4>Physical measurements</h4><ul><li>Height, bust / chest, waist and hips</li><li>Shoe size and clothing size (EU)</li></ul></div><div><p className="section-kicker">Additional information</p><h4>About you</h4><ul><li>Hair color and eye color</li><li>Previous modeling experience, if any</li><li>Languages spoken</li><li>Instagram or portfolio links, optional</li></ul><h4>Photographs</h4><ul><li>Portrait, full-length, side profile</li><li>Three-quarter portrait</li><li>Natural light, simple clothing, minimal makeup</li></ul></div></div><div className="info-process"><p className="section-kicker">Application process</p>{applicationSteps.map((step, index) => <p key={step}><b>{index + 1}</b>{step}</p>)}</div><a className="text-link" href="#contact">Apply to KAVRO <Arrow /></a></article></Reveal><Reveal><article className="info-block info-about"><div className="info-block-heading"><span>03</span><div><p className="section-kicker">The agency</p><h3>About KAVRO</h3></div></div><p className="info-lede">KAVRO is an online model agency connecting emerging talent with opportunities across Europe. We make model discovery and collaboration more accessible through a digital platform built around people, not barriers.</p><p className="info-lede">Our goal is to discover new faces, help people enter the modeling industry and connect talent with projects shaping fashion, advertising and beauty. Operating online, KAVRO makes opportunities accessible beyond geographical boundaries.</p><div className="info-signoff">KAVRO<br /><em>Connecting Talent. Shaping Beauty.</em></div></article></Reveal></div></div></section>
}

function Process() {
  const steps = [['01', 'Listen', 'We start with the why, the tension and the opportunity hiding in plain sight.'], ['02', 'Shape', 'A clear direction turns a complex brief into a set of decisive moves.'], ['03', 'Make', 'Our designers and developers build with care, curiosity and a fast feedback loop.'], ['04', 'Release', 'We launch, learn and leave you with a digital foundation that keeps moving.']]
  return <section className="section process" id="process"><div className="container process-grid"><Reveal><div className="process-intro"><p className="section-kicker">How we work</p><h2>Small team.<br /><em>Big attention.</em></h2><p>No layers. No theatre. The people you meet are the people doing the work.</p></div></Reveal><div className="steps">{steps.map(([num, title, text]) => <Reveal key={num}><article className="step"><span>{num}</span><div><h3>{title}</h3><p>{text}</p></div><Arrow /></article></Reveal>)}</div></div></section>
}

function Models() {
  const roster = useModelRoster()
  const [activeIndex, setActiveIndex] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % roster.length), 5200)
    return () => window.clearInterval(timer)
  }, [roster.length])
  const model = roster[activeIndex % roster.length]
  function move(step) { setActiveIndex((current) => (current + step + roster.length) % roster.length) }
  return <section className="section models" id="models"><div className="container"><Reveal><div className="models-heading"><div><p className="section-kicker">KAVRO / Models</p><h2>Models</h2></div><a className="models-heading-action" href="#model-directory">Full roster <Arrow diagonal /></a></div></Reveal><Reveal className="models-carousel"><div className="models-carousel-photo"><div className={`model-photo ${model.visual}`} style={modelPhotoStyle(model)}><span>PORTRAIT / {model.gender.toUpperCase()}</span></div><div className="models-carousel-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous model">&larr;</button><span>{String((activeIndex % roster.length) + 1).padStart(2, '0')} / {String(roster.length).padStart(2, '0')}</span><button type="button" onClick={() => move(1)} aria-label="Next model">&rarr;</button></div></div><div className="models-carousel-copy"><img className="model-kavro-mark" src="/kavro-logo.svg" alt="KAVRO" /><p className="section-kicker">Selected profile</p><h3>{model.name}</h3><p className="models-carousel-role">{model.gender} · {model.age} · {model.categories}</p><div className="models-carousel-specs"><span><b>Full Name</b>{model.name}</span><span><b>Age / Gender</b>{model.age} · {model.gender}</span><span><b>Height</b>{model.height}</span><span><b>Bust / Chest</b>{model.bust}</span><span><b>Waist / Hips</b>{model.waist} · {model.hips}</span><span><b>Location</b>{model.location}</span><span><b>Languages</b>{model.languages}</span><span><b>Experience</b>{model.experience}</span></div><div className="models-carousel-actions"><a className="button button-light" href="#contact">Book this model <Arrow /></a><a className="text-link" href="#model-directory">View full profile <Arrow /></a><a className="text-link become-model-link" href="#contact">Become the first model <Arrow /></a></div></div></Reveal></div></section>
}

function ModelDirectory() {
  const roster = useModelRoster()
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const visibleModels = category === 'All' ? roster : roster.filter((model) => model.gender === category)
  const activeModel = selected || visibleModels[0]
  return <main className="models-directory"><div className="container"><div className="directory-top"><a className="text-link" href="#models"><Arrow /> Back to KAVRO</a><span className="section-kicker">KAVRO / Model roster</span></div><div className="directory-heading"><div><p className="section-kicker">Available talent</p><h1>Models<br /><em>with presence.</em></h1></div><p>Explore the KAVRO roster. Select a profile to review measurements, experience and the categories they are ready for.</p></div><div className="model-filters" role="tablist" aria-label="Filter models by gender">{['All', 'Female', 'Male'].map((item) => <button className={category === item ? 'is-active' : ''} key={item} onClick={() => { setCategory(item); setSelected(null) }} role="tab" aria-selected={category === item}>{item}</button>)}</div><div className="directory-layout"><div className="directory-grid">{visibleModels.map((model) => <button className={activeModel?.id === model.id ? 'directory-card is-selected' : 'directory-card'} key={model.id} onClick={() => setSelected(model)}><div className={`model-photo ${model.visual}`} style={modelPhotoStyle(model)}><span>VIEW PROFILE</span></div><div className="directory-card-meta"><h2>{model.name}</h2><p>{model.gender} · {model.age}</p></div></button>)}</div>{activeModel && <ModelDetails model={activeModel} />}</div></div></main>
}

function ModelDetails({ model }) {
  const details = [['Full Name', model.name], ['Age', model.age], ['Gender', model.gender], ['Height', model.height], ['Bust / Chest', model.bust], ['Waist', model.waist], ['Hips', model.hips], ['Shoe Size', model.shoe], ['Hair Color', model.hair], ['Eye Color', model.eyes], ['Location', model.location], ['Languages', model.languages], ['Modeling Categories', model.categories], ['Experience', model.experience]]
  return <aside className="model-details"><div className={`model-details-image model-photo ${model.visual}`} style={modelPhotoStyle(model)}><span>{model.name.toUpperCase()}</span></div><div className="model-details-head"><div><img className="model-kavro-mark" src="/kavro-logo.svg" alt="KAVRO" /><p className="section-kicker">Selected profile</p><h2>{model.name}</h2></div><span>{model.gender} / {model.age}</span></div><dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><a className="button button-light" href="#contact">Book this model <Arrow /></a></aside>
}

function Contact() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [session, setSession] = useState(null)
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!supabaseConfigured) return undefined
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) setSession(data.session) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    const draft = sessionStorage.getItem('kavro-contact-draft')
    if (draft) {
      try { const values = JSON.parse(draft); setName(values.name || ''); setMessage(values.message || '') } catch { sessionStorage.removeItem('kavro-contact-draft') }
    }
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])
  async function submit(e) {
    e.preventDefault(); setError('')
    if (!session) {
      if (!supabaseConfigured) { setError('Google sign-in is not configured on this deployment.'); return }
      sessionStorage.setItem('kavro-contact-draft', JSON.stringify({ name, message }))
      sessionStorage.setItem('kavro-auth-intent', 'contact')
      window.location.hash = 'login'
      return
    }
    if (!name.trim() || !message.trim()) { setError('Please add your name and a message.'); return }
    setStatus('loading')
    try {
      const { data: authData } = await supabase.auth.getSession()
      if (!authData.session?.access_token) throw new Error('Your Google session expired. Please sign in again.')
      const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authData.session.access_token}` }, body: JSON.stringify({ name: name.trim(), message: message.trim() }) })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Could not send your inquiry.')
      setStatus('success'); setError(result.warning || ''); setName(''); setMessage(''); sessionStorage.removeItem('kavro-contact-draft')
    } catch (sendError) { setStatus('error'); setError(sendError.message || 'Something went wrong. Please try again.') }
  }
  return <section className="section contact" id="contact"><div className="container contact-grid"><Reveal><div className="contact-intro"><p className="section-kicker">Have a good one?</p><h2>Let&apos;s make<br /><em>it matter.</em></h2><p>Send us a note. Sign in with Google first so we can reply to your account email.</p><a href="mailto:kavroagency21@gmail.com" className="contact-email">kavroagency21@gmail.com <Arrow /></a></div></Reveal><Reveal><form className="contact-form" onSubmit={submit} noValidate><div className="signed-in-line">{session ? <><span className="signed-dot" /> Sending as <strong>{session.user.email}</strong></> : <><GoogleMark /> <span>Google sign-in required to send a message</span></>}</div><label>Name<input name="name" type="text" placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} /></label><label>What can we help with?<textarea name="message" rows="4" placeholder="A few words about the project, timeline or ambition..." value={message} onChange={(event) => setMessage(event.target.value)} /></label><div className="form-bottom"><span>{status === 'success' ? 'Thank you — your message has been sent.' : status === 'loading' ? 'Sending your note…' : session ? `Reply will go to ${session.user.email}` : 'You will continue with Google before sending.'}</span><button className="button button-light" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending' : session ? 'Send inquiry' : 'Sign in & send'} <Arrow /></button></div>{error && <p className="form-error" role="alert">{error}</p>}</form></Reveal></div></section>
}

function FooterEmail() {
  const [copied, setCopied] = useState(false)
  async function copyEmail(event) { event.preventDefault(); try { await navigator.clipboard.writeText('kavroagency21@gmail.com'); setCopied(true); window.setTimeout(() => setCopied(false), 1800) } catch { window.location.hash = 'contact' } }
  return <button className="footer-email" type="button" onClick={copyEmail}>{copied ? 'Copied' : 'Email'}</button>
}

function Footer() { return <footer className="footer"><div className="footer-bricks" aria-hidden="true">{Array.from({ length: 14 }, (_, index) => <span key={index} />)}</div><div className="container footer-top"><Logo /><p>Digital with direction.<br />Built with intent.</p><a className="footer-arrow" href="#top" aria-label="Back to top">↗</a></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Kavro Agency</span><span>Europe / Worldwide</span><div><FooterEmail /></div></div></footer> }

function App() {
  const params = new URLSearchParams(window.location.search)
  const authReturn = params.get('auth')
  const initialView = window.location.pathname === '/admin' || authReturn === 'admin' ? '#admin' : authReturn === 'contact' ? '#contact' : authReturn === 'account' ? '#account' : window.location.hash
  const [hash, setHash] = useState(initialView)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('is-visible') }), { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    if (authReturn === 'contact') { document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); sessionStorage.removeItem('kavro-auth-intent') } else if (authReturn === 'account') sessionStorage.removeItem('kavro-auth-intent')
    const onHashChange = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHashChange)
    return () => { observer.disconnect(); window.removeEventListener('hashchange', onHashChange) }
  }, [hash])
  const overlays = <>{hash === '#login' && <GoogleAuth />}{hash === '#admin' && <><AdminOverlay /><AdminModelsLauncher /></>}{hash === '#admin-models' && <AdminModelsOverlay />}{hash === '#account' && <AccountOverlay />}</>
  if (hash === '#model-directory') return <><Header /><ModelDirectory /><Footer />{overlays}</>
  return <><Header /><main><Hero /><About /><Services /><Studio /><Process /><Info /><Models /><Contact /></main><Footer />{overlays}</>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
