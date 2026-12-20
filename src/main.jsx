import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const services = [
  { number: '01', title: 'Web Development', text: 'Digital products with a sharp point of view — fast, considered and built to last.', className: 'service-feature' },
  { number: '02', title: 'UI/UX Design', text: 'Interfaces that make complex things feel clear, natural and worth returning to.' },
  { number: '03', title: 'Branding', text: 'Distinct visual systems that turn a good idea into a brand people remember.' },
  { number: '04', title: 'SEO Optimization', text: 'Technical foundations and content direction that put your best work in front of people.' },
  { number: '05', title: 'Digital Marketing', text: 'Campaigns with a human pulse, built around the audiences who matter most.' },
  { number: '06', title: 'Custom Solutions', text: 'The right answer when the usual answer does not fit your ambition.' },
]

const projects = [
  { title: 'Morrow', type: 'Brand & digital experience', year: '2024', className: 'project-morrow', art: 'morrow-art' },
  { title: 'Onda Objects', type: 'E-commerce · identity', year: '2024', className: 'project-onda', art: 'onda-art' },
  { title: 'Hush House', type: 'Strategy · web development', year: '2023', className: 'project-hush', art: 'hush-art' },
]

function Arrow({ diagonal = false }) {
  return <span className={diagonal ? 'arrow arrow-diagonal' : 'arrow'}>↗</span>
}

function Logo() {
  return <a className="logo" href="#top" aria-label="Kavra Agency home"><span className="logo-mark">K</span><span>kavra</span></a>
}

function Header() {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <div className="header-inner">
      <Logo />
      <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label="Main navigation">
        <a href="#about" onClick={() => setOpen(false)}>About</a>
        <a href="#services" onClick={() => setOpen(false)}>Services</a>
        <a href="#work" onClick={() => setOpen(false)}>Work</a>
        <a href="#process" onClick={() => setOpen(false)}>Process</a>
        <a href="#models" onClick={() => setOpen(false)}>Models</a>
      </nav>
      <a className="header-cta" href="#contact">Let&apos;s talk <Arrow /></a>
      <button className={open ? 'menu-toggle is-open' : 'menu-toggle'} onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}><span /><span /></button>
    </div>
  </header>
}

function Reveal({ children, className = '' }) {
  return <div className={`reveal ${className}`}>{children}</div>
}

function HeroArt() {
  return <div className="hero-art" aria-label="Abstract Kavra visual">
    <div className="hero-grid" />
    <div className="hero-orbit orbit-one" />
    <div className="hero-orbit orbit-two" />
    <div className="hero-orb"><span>KA</span></div>
    <div className="hero-art-label label-top">KAVRA / 01 — DIGITAL STUDIO</div>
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
        <Reveal><div className="hero-actions"><a className="button button-light" href="#contact">Start a project <Arrow /></a><a className="text-link" href="#work">See our work <Arrow /></a></div></Reveal>
      </div>
      <Reveal className="hero-art-wrap"><HeroArt /></Reveal>
    </div>
    <div className="container hero-foot"><span>Based everywhere / working with intent</span><span className="scroll-note">Scroll to explore <span className="scroll-line" /></span></div>
  </section>
}

function About() {
  return <section className="section about" id="about"><div className="container about-grid">
    <Reveal><p className="section-kicker">A small studio with a wide lens</p></Reveal>
    <Reveal><div className="about-copy"><h2>Good work has a <em>feeling</em> before it has a format.</h2><p>We are Kavra — a focused digital agency for ambitious founders, teams and brands. We bring strategy, craft and just enough friction to make something people notice.</p><a className="text-link" href="#contact">Get to know us <Arrow /></a></div></Reveal>
    <Reveal className="about-note"><span>Our belief</span><strong>Clarity is a creative advantage.</strong></Reveal>
  </div></section>
}

function Services() {
  return <section className="section services" id="services"><div className="container"><Reveal><div className="section-heading"><p className="section-kicker">What we do</p><h2>From first thought<br /><em>to lasting impression.</em></h2></div></Reveal><div className="services-grid">{services.map((service, i) => <Reveal key={service.number} className={service.className}><article className="service-item"><div className="service-top"><span>{service.number}</span><Arrow /></div><h3>{service.title}</h3><p>{service.text}</p><span className="service-rule" /></article></Reveal>)}</div></div></section>
}

function ProjectArt({ type }) {
  if (type === 'morrow-art') return <div className="art-inner art-morrow"><div className="morrow-sun" /><div className="morrow-type">MORROW<br /><small>EVERYDAY / EXTRAORDINARY</small></div><div className="morrow-shape" /></div>
  if (type === 'onda-art') return <div className="art-inner art-onda"><div className="onda-ring" /><div className="onda-copy">O<br /><span>onda objects</span></div><div className="onda-line" /></div>
  return <div className="art-inner art-hush"><div className="hush-moon" /><div className="hush-type">HUSH<br /><span>HOUSE</span></div><div className="hush-grid" /></div>
}

function Work() {
  return <section className="section work" id="work"><div className="container"><Reveal><div className="work-heading"><div><p className="section-kicker">Selected work</p><h2>Made to be <em>felt.</em></h2></div><a className="text-link" href="mailto:kavroagency21@gmail.com">See all projects <Arrow /></a></div></Reveal><div className="projects-grid">{projects.map((project) => <Reveal key={project.title} className={project.className}><a className="project" href="#contact"><div className={`project-art ${project.art}`}><ProjectArt type={project.art} /></div><div className="project-meta"><div><h3>{project.title}</h3><p>{project.type}</p></div><span>{project.year} <Arrow /></span></div></a></Reveal>)}</div></div></section>
}

function Process() {
  const steps = [['01', 'Listen', 'We start with the why, the tension and the opportunity hiding in plain sight.'], ['02', 'Shape', 'A clear direction turns a complex brief into a set of decisive moves.'], ['03', 'Make', 'Our designers and developers build with care, curiosity and a fast feedback loop.'], ['04', 'Release', 'We launch, learn and leave you with a digital foundation that keeps moving.']]
  return <section className="section process" id="process"><div className="container process-grid"><Reveal><div className="process-intro"><p className="section-kicker">How we work</p><h2>Small team.<br /><em>Big attention.</em></h2><p>No layers. No theatre. The people you meet are the people doing the work.</p></div></Reveal><div className="steps">{steps.map(([num, title, text]) => <Reveal key={num}><article className="step"><span>{num}</span><div><h3>{title}</h3><p>{text}</p></div><Arrow /></article></Reveal>)}</div></div></section>
}

function Models() {
  return <section className="section models" id="models"><div className="container models-grid"><Reveal><div className="models-copy"><p className="section-kicker">Models</p><h2>Built in<br /><em>progress.</em></h2><p>Our model library is currently in development. We are shaping a small set of focused tools for teams who want clearer digital work.</p><span className="models-status"><i /> Models coming soon</span></div></Reveal><Reveal className="models-visual"><div className="model-orbit orbit-a" /><div className="model-orbit orbit-b" /><div className="model-core"><span>KV</span></div><div className="model-node node-a" /><div className="model-node node-b" /><div className="model-node node-c" /><span className="visual-label visual-label-a">IN DEVELOPMENT</span><span className="visual-label visual-label-b">KAVRA / 02</span></Reveal></div></section>
}

function Contact() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault(); setError(''); const form = new FormData(e.currentTarget); const data = Object.fromEntries(form)
    if (!data.name || !data.email || !data.message || !/^\S+@\S+\.\S+$/.test(data.email)) { setError('Please add your name, a valid email and a little about the project.'); return }
    setStatus('loading')
    try { const response = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }); if (!response.ok) throw new Error('send'); setStatus('success'); e.currentTarget.reset() } catch { setStatus('error'); setError('Something went wrong. Please email us directly at kavroagency21@gmail.com.') }
  }
  return <section className="section contact" id="contact"><div className="container contact-grid"><Reveal><div className="contact-intro"><p className="section-kicker">Have a good one?</p><h2>Let&apos;s make<br /><em>it matter.</em></h2><p>Tell us what you are working on, where you are stuck or where you want to go next.</p><a href="mailto:kavroagency21@gmail.com" className="contact-email">kavroagency21@gmail.com <Arrow /></a></div></Reveal><Reveal><form className="contact-form" onSubmit={submit} noValidate><div className="form-row"><label>Name<input name="name" type="text" placeholder="Your name" /></label><label>Email<input name="email" type="email" placeholder="you@company.com" /></label></div><label>What can we help with?<textarea name="message" rows="4" placeholder="A few words about the project, timeline or ambition..." /></label><div className="form-bottom"><span>{status === 'success' ? 'Thank you — we will be in touch shortly.' : status === 'loading' ? 'Sending your note…' : 'Usually replies within 1–2 working days.'}</span><button className="button button-light" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending' : 'Send inquiry'} <Arrow /></button></div>{error && <p className="form-error" role="alert">{error}</p>}</form></Reveal></div></section>
}

function Footer() { return <footer className="footer"><div className="container footer-top"><Logo /><p>Digital with direction.<br />Built with intent.</p><a className="footer-arrow" href="#top" aria-label="Back to top">↗</a></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Kavra Agency</span><span>Milan / Worldwide</span><div><a href="mailto:kavroagency21@gmail.com">Email</a></div></div></footer> }

function App() { useEffect(() => { const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('is-visible') }), { threshold: 0.12 }); document.querySelectorAll('.reveal').forEach((el) => observer.observe(el)); return () => observer.disconnect() }, []); return <><Header /><main><Hero /><About /><Services /><Work /><Process /><Models /><Contact /></main><Footer /></> }

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
