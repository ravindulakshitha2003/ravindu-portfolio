import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowRight, ArrowUpRight, BrainCircuit, Check, Cloud, Code2, Github, GraduationCap, Linkedin, Mail, MapPin, Menu, MessageCircle, Moon, Phone, Sun, Trophy, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { Lanyard, Portrait } from './Lanyard';
import { TechCircuit } from './TechCircuit';
import { profile, skills, type Project } from './content';
import { AdminPage } from './AdminPage';
import { ContentImage } from './ContentImage';
import { usePortfolioContent } from './contentStore';
import './style.css';
import './portfolio-theme.css';

gsap.registerPlugin(ScrollTrigger);
const icons = { brain: BrainCircuit, activity: Activity, code: Code2, cloud: Cloud };
const navigation = [{ name: 'About', id: 'about' }, { name: 'Projects', id: 'work' }, { name: 'Skills', id: 'expertise' }, { name: 'Achievements', id: 'achievements' }];

function TypingGreeting() {
  const prefix = 'Hi, I’m ';
  const name = `${profile.firstName}.`;
  const greeting = prefix + name;
  const [count, setCount] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? greeting.length : 0);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const finish = () => { window.clearTimeout(timer); setCount(greeting.length); };
    if (motion.matches) { finish(); return; }
    let position = 0;
    const next = () => {
      position++;
      setCount(position);
      if (position < greeting.length) timer = window.setTimeout(next, position === prefix.length ? 150 : 78);
    };
    timer = window.setTimeout(next, 300);
    const onMotionChange = () => { if (motion.matches) finish(); };
    motion.addEventListener('change', onMotionChange);
    return () => { window.clearTimeout(timer); motion.removeEventListener('change', onMotionChange); };
  }, [greeting.length, prefix.length]);

  return <h1 id="hero-title" className="hero-reveal typing-greeting" aria-label={greeting}>
    <span className="typing-measure" aria-hidden="true">{prefix}<span className="greeting-name">{name}</span></span>
    <span className="typing-visible" aria-hidden="true">{prefix.slice(0, count)}<span className="greeting-name">{name.slice(0, Math.max(0, count - prefix.length))}</span><span className={`typing-caret${count === greeting.length ? ' finished' : ''}`}/></span>
  </h1>;
}

function ProjectImage({ project }: { project: Project }) {
  return <ContentImage src={project.cover} alt={project.coverAlt || project.name} className="project-image"/>;
}

function App() {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try { return localStorage.getItem('ravindu-portfolio-theme') === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });
  useEffect(() => {
    try { localStorage.setItem('ravindu-portfolio-theme', theme); } catch { /* Theme remains available for the current page. */ }
  }, [theme]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [copied, setCopied] = useState(false);
  const { content } = usePortfolioContent();
  const projects = [...content.projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const achievements = content.achievements;
  useEffect(() => { ScrollTrigger.refresh(); }, [content]);

  useEffect(() => {
    document.title = `${profile.name} — Software & AI Engineer`;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ lerp: .1, smoothWheel: true, anchors: { offset: -72 } });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    const context = gsap.context(() => {
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } });
      entrance.from('.hero-reveal', { y: 30, opacity: 0, stagger: .12, duration: .85 })
        .from('.lanyard-panel', { y: 24, opacity: 0, duration: 1.1 }, 0.2);
      gsap.utils.toArray<HTMLElement>('[data-reveal]:not(.project-card):not(.skill-card):not(.achievement-card)').forEach(element => {
        gsap.from(element, { y: 28, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: element, start: 'top 92%', once: true } });
      });
      ScrollTrigger.batch('.project-card, .skill-card, .achievement-card', {
        start: 'top 94%', once: true,
        onEnter: elements => gsap.from(elements, { y: 34, opacity: 0, stagger: .09, duration: .75, ease: 'power3.out', overwrite: 'auto' }),
      });
      const media = gsap.matchMedia();
      media.add('(min-width: 761px)', () => {
        gsap.utils.toArray<HTMLElement>('.project-image, .about-portrait').forEach(image => {
          gsap.fromTo(image, { '--image-shift': '-7px' }, { '--image-shift': '7px', ease: 'none', scrollTrigger: { trigger: image, start: 'top bottom', end: 'bottom top', scrub: .9 } });
        });
      });
      return () => media.revert();
    }, root);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts.ready.then(refresh);
    return () => { window.removeEventListener('load', refresh); context.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  useEffect(() => { if (selected) dialog.current?.showModal(); }, [selected]);
  const close = () => { dialog.current?.close(); setSelected(null); };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); window.setTimeout(() => setCopied(false), 2000); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };

  return <div ref={root} className="site" data-theme={theme}>
    <header className="header">
      <div className="container header-inner">
        <a className="brand" href="#home" aria-label="Home"><span className="brand-symbol">{profile.firstName.charAt(0)}.</span><span>{profile.firstName}<span className="brand-period">.</span></span></a>
        <nav className={menuOpen ? 'nav open' : 'nav'} aria-label="Main navigation">{navigation.map(item => <a key={item.id} href={`#${item.id}`} onClick={() => setMenuOpen(false)}>{item.name}</a>)}</nav>
        <div className="header-actions"><button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')}><span className="theme-icon" key={theme}>{theme === 'dark' ? <Sun size={19}/> : <Moon size={19}/>}</span></button><a className="header-contact" href="#contact">Let's talk <ArrowUpRight size={16}/></a></div>
        <button className="menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>
    <main id="home">
      <section className="hero container" aria-labelledby="hero-title">
        <div className="hero-lighting" aria-hidden="true"><span/><span/></div>
        <div className="hero-content">
          <div className="hero-reveal availability"><span/> Open to internships & opportunities</div>
          <TypingGreeting/>
          <h2 className="hero-reveal hero-role">Aspiring software engineer<br className="desktop-break"/> with a focus on <strong>AI & ML.</strong></h2>
          <p className="hero-reveal hero-description">I’m a Computer Science student who enjoys building intelligent tools, AI agents and full-stack applications that solve everyday problems.</p>
          <div className="hero-reveal hero-actions"><a className="primary-button" href="#work">View my projects <ArrowUpRight size={18}/></a><a className="secondary-button" href="#about">More about me <ArrowRight size={17}/></a></div>
          <div className="hero-reveal hero-location"><MapPin size={16}/>{profile.location}<span/> <GraduationCap size={19}/>{profile.university}</div>
        </div>
        <Lanyard/>
      </section>
      <div className="focus-strip"><div className="container focus-inner"><span>What I work with</span><div><BrainCircuit size={20}/> Agentic AI</div><div><Activity size={20}/> Machine Learning</div><div><Code2 size={20}/> Full-stack</div><div><Cloud size={20}/> AWS</div></div></div>
      <TechCircuit/>
      <section id="about" className="section about container">
        <div className="about-photo-wrap" data-reveal><Portrait className="about-portrait"/><div className="photo-caption"><span>{profile.name}</span><span><MapPin size={15}/> {profile.location}</span></div></div>
        <div className="about-copy" data-reveal>
          <span className="eyebrow">About me</span>
          <h2>Curious about <span>technology.</span><br/>Driven to learn.</h2>
          <p>I’m {profile.name}, a Computer Science undergraduate at the {profile.university}. I enjoy working on software, exploring AI and turning ideas into practical applications.</p>
          <p>I'm especially interested in AI agents, machine learning and full-stack development. I've also completed AWS learning and enjoy exploring how to bring applications to the cloud.</p>
          <div className="facts">
            <div><span className="fact-icon"><GraduationCap size={21}/></span><div><strong>{profile.university}</strong><small>Computer Science · Undergraduate</small></div></div>
            <div><span className="fact-icon"><Cloud size={21}/></span><div><strong>AWS learning completed</strong><small>Credential details to be added</small></div></div>
          </div>
          <div className="about-socials"><a href={profile.github} target="_blank" rel="noreferrer"><Github size={17}/> GitHub <ArrowUpRight size={14}/></a><a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17}/> LinkedIn <ArrowUpRight size={14}/></a></div>
        </div>
      </section>
      <section id="work" className="work-section"><div className="container section work">
        <div className="section-head" data-reveal><div><span className="eyebrow">Portfolio</span><h2>Selected <span>projects.</span></h2></div><p>Projects I've built across AI, conservation, agriculture and full-stack development.</p></div>
        <div className="project-grid">{projects.length === 0 && <p className="portfolio-empty">New projects will appear here.</p>}{projects.map(project => <article className={`project-card${project.featured ? ' featured' : ''}`} data-reveal key={project.id}>
          <ProjectImage project={project}/>
          <div className="project-copy">
            <span className="project-category">{project.category}{project.status && <span className="project-status">{project.status}</span>}</span>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <div className="tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div>
            <div className="project-actions"><button className="project-link" onClick={() => setSelected(project)}>View project <ArrowUpRight size={17}/></button>{project.links[0] && <a className="repo-link" href={project.links[0].url} target="_blank" rel="noreferrer" aria-label={`GitHub source for ${project.name}`}><Github size={16}/> Source</a>}</div>
          </div>
        </article>)}</div>
        <div className="projects-more" data-reveal><a href={profile.github} className="secondary-button" target="_blank" rel="noreferrer"><Github size={18}/> View all projects on GitHub <ArrowUpRight size={16}/></a></div>
      </div></section>
      <section id="expertise" className="container section expertise">
        <div className="section-head" data-reveal><div><span className="eyebrow">My skills</span><h2>What I <span>work with.</span></h2></div><p>I'm always learning and looking for ways to build useful, reliable software.</p></div>
        <div className="skill-grid">{skills.map(skill => { const Icon = icons[skill.icon as keyof typeof icons]; return <article className="skill-card" data-reveal key={skill.number}><span className="skill-icon"><Icon size={24} strokeWidth={1.7}/></span><h3>{skill.title}</h3><p>{skill.description}</p><div className="tags">{skill.tools.map(tool => <span key={tool}>{tool}</span>)}</div></article>; })}</div>
      </section>
      <section id="achievements" className="achievements-section"><div className="section container">
        <div className="section-head" data-reveal><div><span className="eyebrow">Beyond the classroom</span><h2>Achievements <span>& activities.</span></h2></div><p>Competitions, teamwork and experiences that have helped me grow as a developer.</p></div>
        <div className="achievement-list">{achievements.length === 0 && <p className="portfolio-empty">New achievements will appear here.</p>}{achievements.map(achievement => <article className="achievement-card" data-reveal key={achievement.id}>
          <div className="achievement-visual">{achievement.image ? <ContentImage src={achievement.image} alt={achievement.imageAlt || achievement.title} className="achievement-media"/> : <><span className="achievement-icon"><Trophy size={35} strokeWidth={1.5}/></span><span className="achievement-year">{achievement.year}</span></>}</div>
          <div className="achievement-content"><span className="achievement-role">{achievement.role}</span><h3>{achievement.title}</h3><p className="achievement-organizer">{achievement.organizer}</p><p>{achievement.description}</p>{achievement.link && <a className="project-link" href={achievement.link} target="_blank" rel="noreferrer">{achievement.link.includes("linkedin.com") ? "See more on LinkedIn" : "View details"} <ArrowUpRight size={16}/></a>}</div>
        </article>)}</div>
      </div></section>
      <footer id="contact" className="footer"><div className="container">
        <div className="footer-main" data-reveal><div><span className="eyebrow">Get in touch</span><h2>Let's build something<br/><span>meaningful.</span></h2><p>I'm open to internships, collaborations and new opportunities in software engineering and AI.</p></div><div className="footer-actions"><a className="primary-button" href={`mailto:${profile.email}`}>Say hello <ArrowUpRight size={18}/></a><div className="contact-buttons"><a className="secondary-button" href={`tel:${profile.phoneInternational}`}><Phone size={17}/> Call me</a><a className="secondary-button" href={profile.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp me</a></div><a className="contact-number" href={`tel:${profile.phoneInternational}`}>{profile.phone}</a><button className="copy-email" onClick={copyEmail}>{copied ? 'Email copied!' : profile.email} {copied ? <Check size={16}/> : <Mail size={16}/>}</button></div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} {profile.name}.</span><div className="socials">{profile.resume && <a href={profile.resume}>Résumé <ArrowUpRight size={14}/></a>}<a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={19}/></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={19}/></a><a href="/admin/" className="portfolio-admin-link">Admin</a><a href="#home">Back to top <ArrowUpRight size={15}/></a></div></div>
      </div></footer>
    </main>
    <dialog ref={dialog} data-lenis-prevent className="project-dialog" onClose={() => setSelected(null)} onClick={event => { if (event.target === dialog.current) close(); }} aria-labelledby="project-dialog-title">
      {selected && <div className="dialog-inner"><button className="dialog-close" onClick={close} aria-label="Close project"><X/></button><span className="eyebrow">{selected.category}</span><h2 id="project-dialog-title">{selected.name}</h2><p>{selected.description}</p><ProjectImage project={selected}/><h3>Project overview</h3><p>{selected.detail}</p><div className="tags">{selected.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="dialog-repos">{selected.links.map(link => <a className="secondary-button" href={link.url} key={link.url} target="_blank" rel="noreferrer"><Github size={16}/> {link.label} <ArrowUpRight size={15}/></a>)}</div></div>}
    </dialog>
  </div>;
}

const isAdminRoute = /^\/admin(?:\/|$)/.test(window.location.pathname);
createRoot(document.getElementById('root')!).render(isAdminRoute ? <AdminPage/> : <App/>);
