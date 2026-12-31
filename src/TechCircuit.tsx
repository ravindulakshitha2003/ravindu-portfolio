import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Network, RotateCcw } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { profile } from './content';
import { circuitTechnologies, technologyGroups, type Technology } from './technologies';
import './tech-circuit.css';

function TechnologyLogo({ technology }: { technology: Technology }) {
  const [failed, setFailed] = useState(false);
  return <span className="technology-logo" aria-hidden="true">
    {technology.slug === 'microservices' ? <Network size={24}/> : failed ? <span>{technology.name.slice(0, 2)}</span> : <img src={`/tech/${technology.slug}.svg`} alt="" draggable={false} onError={() => setFailed(true)}/>}
  </span>;
}

type Connection = { path: string; side: 'cyan' | 'violet' };

export function TechCircuit() {
  const board = useRef<HTMLDivElement>(null);
  const core = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const replayAction = useRef<() => void>(() => {});
  const [connections, setConnections] = useState<Connection[]>([]);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'complete'>('ready');

  useEffect(() => {
    const stage = board.current;
    const hub = core.current;
    if (!stage || !hub) return;
    const measure = () => {
      const mobile = window.matchMedia('(max-width: 880px)').matches;
      const nodes = Array.from(stage.querySelectorAll<HTMLElement>('.circuit-node'));
      const center = (element: HTMLElement) => ({ x: element.offsetLeft + element.offsetWidth / 2, y: element.offsetTop + element.offsetHeight / 2 });
      const hubCenter = center(hub);
      const paths = nodes.map((node, index): Connection => {
        const source = center(node);
        const edge = mobile ? index < 8 : index % 4 < 2;
        let path: string;
        if (mobile) {
          const direction = source.y < hubCenter.y ? 1 : -1;
          const bendY = hubCenter.y - direction * (hub.offsetHeight / 2 + 12 + (index % 4) * 4);
          const targetX = hubCenter.x + (index % 4 - 1.5) * 19;
          path = `M ${source.x} ${source.y} V ${bendY} H ${targetX} V ${hubCenter.y}`;
        } else {
          const direction = source.x < hubCenter.x ? 1 : -1;
          const bendX = hubCenter.x - direction * (hub.offsetWidth / 2 + 12 + (Math.floor(index / 4) % 4) * 8);
          const targetY = hubCenter.y + (Math.floor(index / 4) - 1.5) * 18;
          path = `M ${source.x} ${source.y} H ${bendX} V ${targetY} H ${hubCenter.x}`;
        }
        return { path, side: edge ? 'cyan' : 'violet' };
      });
      setConnections(paths);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = board.current;
    if (!stage || !connections.length) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nodes = stage.querySelectorAll('.circuit-node');
    const paths = stage.querySelectorAll('.circuit-trace');
    const hub = stage.querySelector('.circuit-core');
    const reset = () => {
      timeline.current?.kill();
      gsap.set(nodes, { clearProps: 'transform,opacity,visibility' });
      gsap.set(paths, { clearProps: 'strokeDashoffset,opacity' });
      gsap.set(hub, { clearProps: 'transform,opacity' });
    };
    const finish = () => { reset(); setPhase('complete'); };
    const play = () => {
      if (media.matches) { finish(); return; }
      reset(); setPhase('playing');
      gsap.set(nodes, { y: -155, autoAlpha: 0, scale: .86, rotation: (index: number) => index % 2 ? 8 : -8 });
      gsap.set(paths, { strokeDashoffset: 1, opacity: 0 });
      gsap.set(hub, { scale: .88, opacity: .45 });
      timeline.current = gsap.timeline({ onComplete: () => setPhase('complete') })
        .to(nodes, { y: 0, autoAlpha: 1, scale: 1, rotation: 0, duration: .65, stagger: .105, ease: 'power3.out' })
        .to(paths, { strokeDashoffset: 0, opacity: 1, duration: .65, stagger: .035, ease: 'power2.inOut' }, '-=.12')
        .to(hub, { scale: 1, opacity: 1, duration: .5, ease: 'power3.out' }, '-=.45');
    };
    replayAction.current = play;
    if (media.matches) { finish(); return reset; }
    gsap.set(nodes, { y: -155, autoAlpha: 0 });
    gsap.set(paths, { opacity: 0, strokeDashoffset: 1 });
    gsap.set(hub, { opacity: .45, scale: .88 });
    setPhase('ready');
    const trigger = ScrollTrigger.create({ trigger: stage, start: 'top 85%', once: true, onEnter: play });
    const motionChanged = () => { if (media.matches) { trigger.kill(); finish(); } };
    media.addEventListener('change', motionChanged);
    return () => { trigger.kill(); media.removeEventListener('change', motionChanged); reset(); };
  }, [connections.length]);

  return <section id="tech-stack" className="tech-circuit-section" aria-labelledby="tech-circuit-title">
    <div className="container section tech-circuit-container">
      <div className="section-head tech-section-header"><div><span className="eyebrow">My technology stack</span><h2 id="tech-circuit-title">Connected by <span>curiosity.</span></h2></div><p>Languages, frameworks and tools I use to turn ideas into working systems.</p></div>
      <div className="circuit-shell">
        <div className="circuit-toolbar"><span className="circuit-status"><span/> {phase === 'complete' ? 'Connected' : phase === 'playing' ? 'Building connections' : 'Technology network'}</span><button type="button" className="circuit-replay" onClick={() => replayAction.current()}><RotateCcw size={15}/> Replay</button></div>
        <div ref={board} className={`circuit-board ${phase}`} aria-label="Technology network connected around Ravindu's monogram">
          <svg className="circuit-wires" aria-hidden="true">{connections.map((connection, index) => <g key={index}><path className={`circuit-track ${connection.side}`} d={connection.path}/><path className={`circuit-trace ${connection.side}`} d={connection.path} pathLength={1}/><path className={`circuit-pulse ${connection.side}`} d={connection.path} pathLength={1} style={{ '--pulse-delay': `${index * .16}s` } as CSSProperties}/></g>)}</svg>
          {circuitTechnologies.map((technology, index) => <div key={technology.slug} className="circuit-node" tabIndex={0} aria-label={technology.name} style={{ '--column': index % 4 < 2 ? index % 4 + 1 : index % 4 + 2, '--row': Math.floor(index / 4) + 1, '--mobile-column': index % 4 + 1, '--mobile-row': Math.floor(index / 4) + (index < 8 ? 1 : 2) } as CSSProperties}><TechnologyLogo technology={technology}/><span>{technology.name}</span></div>)}
          <div className="circuit-core" ref={core}><div className="circuit-chip"><span>{profile.firstName.charAt(0)}<i>.</i></span></div><strong>{profile.firstName}</strong><small>Software & AI</small></div>
        </div>
      </div>
      <div className="tech-inventory" data-reveal><div className="tech-inventory-head"><h3>Explore the stack</h3><a href={profile.github} target="_blank" rel="noreferrer">GitHub profile <ArrowUpRight size={15}/></a></div><div className="technology-groups">{technologyGroups.map(group => <article className="technology-group" key={group.name}><h4>{group.name}</h4><div className="technology-list">{group.items.map(technology => <span className="technology-pill" key={technology.slug}><TechnologyLogo technology={technology}/>{technology.name}</span>)}</div></article>)}</div></div>
    </div>
  </section>;
}
