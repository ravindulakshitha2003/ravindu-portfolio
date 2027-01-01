import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Network, Pause, Play } from 'lucide-react';
import { technologyGroups, type Technology } from './technologies';
import './tech-marquee.css';

const previewSlugs = ['java', 'python', 'javascript', 'cplusplus', 'react', 'reactnative', 'springboot', 'nodejs', 'pytorch', 'tensorflow', 'n8n', 'mongodb', 'kafka', 'aws', 'docker', 'kubernetes'];
const previewTechnologies = previewSlugs.map(slug => technologyGroups.flatMap(group => group.items).find(technology => technology.slug === slug)!);
const pixelsPerSecond = 42;

function TechnologyLogo({ technology }: { technology: Technology }) {
  const [failed, setFailed] = useState(false);
  return <span className="marquee-logo" aria-hidden="true">
    {technology.slug === 'microservices' ? <Network size={24}/> : failed ? <span>{technology.name.slice(0, 2)}</span> : <img src={`/tech/${technology.slug}.svg`} alt="" draggable={false} onError={() => setFailed(true)}/>}
  </span>;
}

export function TechMarquee() {
  const track = useRef<HTMLDivElement>(null);
  const firstGroup = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const group = firstGroup.current;
    const element = track.current;
    if (!group || !element) return;
    const measure = () => {
      element.style.setProperty('--marquee-duration', `${group.scrollWidth / pixelsPerSecond}s`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    return () => observer.disconnect();
  }, []);

  return <section id="tech-stack" className="tech-marquee-section" aria-labelledby="tech-stack-title">
    <div className="container tech-marquee-header">
      <h2 id="tech-stack-title">My technology stack</h2>
      <div className="marquee-actions">
        <button className="marquee-control" type="button" aria-label={paused ? 'Resume technology scrolling' : 'Pause technology scrolling'} onClick={() => setPaused(value => !value)}>
          {paused ? <Play size={15}/> : <Pause size={15}/>}
        </button>
        <button type="button" className="tech-details-toggle" aria-expanded={expanded} aria-controls="tech-stack-details" onClick={() => setExpanded(value => !value)}>
          {expanded ? 'Hide details' : 'More details'} <ChevronDown size={15} className={expanded ? 'is-expanded' : ''}/>
        </button>
      </div>
    </div>
    <div className="marquee-window">
      <div ref={track} className={`marquee-track${paused ? ' is-paused' : ''}`}>
        {[0, 1].map(copy => <ul ref={copy === 0 ? firstGroup : undefined} className="marquee-group" aria-hidden={copy === 1 ? true : undefined} key={copy}>
          {previewTechnologies.map(technology => <li className="marquee-item" key={technology.slug}><TechnologyLogo technology={technology}/><span>{technology.name}</span></li>)}
        </ul>)}
      </div>
    </div>
    <div id="tech-stack-details" className="container tech-details" hidden={!expanded}>
      {expanded && <div className="tech-detail-groups">{technologyGroups.map(group => <article className="tech-detail-group" key={group.name}>
        <h3>{group.name}</h3>
        <ul className="tech-detail-list">{group.items.map(technology => <li className="marquee-item" key={technology.slug}><TechnologyLogo technology={technology}/><span>{technology.name}</span></li>)}</ul>
      </article>)}</div>}
    </div>
  </section>;
}
