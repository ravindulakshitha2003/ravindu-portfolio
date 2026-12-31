import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeftRight, GraduationCap, MapPin, Sparkles, UserRound } from 'lucide-react';
import { profile } from './content';

export function Portrait({ className = '' }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  return <span className={`portrait ${className}`}>
    <span className="portrait-placeholder" aria-hidden="true"><UserRound strokeWidth={1.15}/><span>{profile.name.charAt(0)}</span></span>
    {!failed && <img draggable={false} src={profile.photo} alt={`Portrait of ${profile.name}`} onError={() => setFailed(true)}/>}
  </span>;
}

type Point = { x: number; y: number; px: number; py: number };
type Drag = { id: number; startX: number; startY: number; startEndX: number; startEndY: number; x: number; y: number; vx: number; vy: number; moved: boolean };
const SEGMENTS = 12;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function drawRibbon(ctx: CanvasRenderingContext2D, points: Point[], width: number) {
  const path = (offset: number) => {
    const nodes = points.map((point, index) => {
      const previous = points[Math.max(0, index - 1)];
      const next = points[Math.min(points.length - 1, index + 1)];
      const dx = next.x - previous.x;
      const dy = next.y - previous.y;
      const length = Math.hypot(dx, dy) || 1;
      return { x: point.x + dy / length * offset, y: point.y - dx / length * offset };
    });
    ctx.beginPath();
    ctx.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < nodes.length - 1; i++) {
      ctx.quadraticCurveTo(nodes[i].x, nodes[i].y, (nodes[i].x + nodes[i + 1].x) / 2, (nodes[i].y + nodes[i + 1].y) / 2);
    }
    const end = nodes[nodes.length - 1];
    ctx.lineTo(end.x, end.y);
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  ctx.save();
  ctx.shadowColor = '#08182e60';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 5;
  ctx.strokeStyle = '#12223c';
  ctx.lineWidth = width + 5;
  path(0); ctx.stroke();
  ctx.restore();
  ctx.lineWidth = width;
  ctx.strokeStyle = '#254f86';
  path(0); ctx.stroke();
  ctx.lineWidth = width * .46;
  ctx.strokeStyle = '#396ba9';
  path(-width * .16); ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#9bdcf4';
  ctx.globalAlpha = .65;
  path(-width * .34); ctx.stroke();
  path(width * .34); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = .7;
  ctx.strokeStyle = '#ffffff14';
  for (let i = -5; i <= 5; i++) {
    path(i * width / 14); ctx.stroke();
  }
}

export function Lanyard() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const badge = useRef<HTMLButtonElement>(null);
  const drag = useRef<Drag | null>(null);
  const end = useRef({ x: 0, y: 0 });
  const releaseVelocity = useRef({ x: 0, y: 0 });
  const ignoreClick = useRef(false);
  const reducedMotion = useRef(false);
  const [flipped, setFlipped] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const container = stage.current;
    const card = badge.current;
    const surface = canvas.current;
    if (!container || !card || !surface) return;
    const ctx = surface.getContext('2d');
    if (!ctx) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let points: Point[] = [];
    let width = 0;
    let height = 0;
    let anchorX = 0;
    const anchorY = -15;
    let segment = 12;
    let angle = 0;
    let twist = 0;
    let previousTime = 0;
    let accumulator = 0;
    let elapsed = 0;
    let frame = 0;
    let visible = true;
    let pixelRatio = 1;
    const render = () => {
      if (!points.length) return;
      const last = points[SEGMENTS];
      const before = points[SEGMENTS - 1];
      const targetAngle = clamp(Math.atan2(-(last.x - before.x), last.y - before.y), -.55, .55);
      angle = reducedMotion.current ? 0 : angle + (targetAngle - angle) * .11;
      const leftSpace = last.x - card.offsetWidth / 2 - 8;
      const rightSpace = width - last.x - card.offsetWidth / 2 - 8;
      const leftLimit = Math.asin(clamp(leftSpace / card.offsetHeight, 0, 1));
      const rightLimit = Math.asin(clamp(rightSpace / card.offsetHeight, 0, 1));
      angle = clamp(angle, -rightLimit, leftLimit);
      twist = reducedMotion.current ? 0 : twist + (clamp((last.x - last.px) * 1.9, -21, 21) - twist) * .08;
      end.current = { x: last.x, y: last.y };
      card.style.transform = `translate3d(${last.x}px, ${last.y}px, 0) translateX(-50%) rotate(${angle}rad)`;
      card.style.setProperty('--badge-twist', `${twist}deg`);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawRibbon(ctx, points, width < 380 ? 27 : 34);
    };
    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.max(1, Math.round(width * pixelRatio));
      surface.height = Math.max(1, Math.round(height * pixelRatio));
      anchorX = width / 2;
      segment = Math.max(6, (height - card.offsetHeight - 26 - anchorY) / SEGMENTS);
      points = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
        const x = anchorX + (reducedMotion.current ? 0 : Math.sin(i / SEGMENTS * Math.PI / 2) * 13);
        const y = anchorY + i * segment;
        return { x, y, px: x, py: y };
      });
      drag.current = null;
      setDragging(false);
      angle = 0;
      twist = 0;
      render();
    };
    const step = () => {
      const activeDrag = drag.current;
      const last = points[SEGMENTS];
      if (releaseVelocity.current.x || releaseVelocity.current.y) {
        last.px -= releaseVelocity.current.x;
        last.py -= releaseVelocity.current.y;
        releaseVelocity.current = { x: 0, y: 0 };
      }
      for (let i = 1; i <= SEGMENTS; i++) {
        const point = points[i];
        const vx = (point.x - point.px) * .984;
        const vy = (point.y - point.py) * .984;
        point.px = point.x;
        point.py = point.y;
        point.x += vx + Math.sin(elapsed * .0011 + i * .2) * .044;
        point.y += vy + (i === SEGMENTS ? .55 : .25);
      }
      if (activeDrag) {
        const margin = card.offsetWidth / 2 + 14;
        let dx = clamp(activeDrag.x, margin, width - margin) - anchorX;
        let dy = Math.max(27, activeDrag.y) - anchorY;
        const length = Math.hypot(dx, dy);
        const maximum = segment * SEGMENTS * .98;
        if (length > maximum) { dx *= maximum / length; dy *= maximum / length; }
        last.x = anchorX + dx;
        last.y = anchorY + dy;
      }
      for (let iteration = 0; iteration < 15; iteration++) {
        points[0].x = anchorX;
        points[0].y = anchorY;
        for (let i = 1; i <= SEGMENTS; i++) {
          const a = points[i - 1];
          const b = points[i];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 1;
          const correction = (distance - segment) / distance;
          const weightA = i === 1 ? 0 : 1;
          const weightB = activeDrag && i === SEGMENTS ? 0 : 1;
          const total = weightA + weightB;
          a.x += dx * correction * weightA / total;
          a.y += dy * correction * weightA / total;
          b.x -= dx * correction * weightB / total;
          b.y -= dy * correction * weightB / total;
        }
      }
      const margin = card.offsetWidth / 2 + 10;
      const boundedX = clamp(last.x, margin, width - margin);
      if (boundedX !== last.x) {
        last.x = boundedX;
        last.px = boundedX;
      }
    };
    const tick = (time: number) => {
      const delta = previousTime ? Math.min(time - previousTime, 50) : 16.7;
      previousTime = time;
      if (visible && !reducedMotion.current && points.length) {
        accumulator += delta;
        while (accumulator >= 1000 / 60) {
          elapsed += 1000 / 60;
          step();
          accumulator -= 1000 / 60;
        }
        render();
      } else {
        accumulator = 0;
      }
      frame = requestAnimationFrame(tick);
    };
    const motionChange = () => { reducedMotion.current = media.matches; resize(); };
    motionChange();
    media.addEventListener('change', motionChange);
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    observer.observe(card);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    visibility.observe(container);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      media.removeEventListener('change', motionChange);
    };
  }, []);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    ignoreClick.current = false;
    if (event.button !== 0 || reducedMotion.current || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      startEndX: end.current.x, startEndY: end.current.y,
      x: end.current.x, y: end.current.y, vx: 0, vy: 0, moved: false,
    };
    setDragging(true);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const x = current.startEndX + event.clientX - current.startX;
    const y = current.startEndY + event.clientY - current.startY;
    current.vx = clamp(x - current.x, -17, 17);
    current.vy = clamp(y - current.y, -17, 17);
    current.x = x;
    current.y = y;
    if (Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 5) current.moved = true;
  };
  const onPointerEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    ignoreClick.current = current.moved || event.type === 'pointercancel';
    if (current.moved && event.type !== 'pointercancel') releaseVelocity.current = { x: current.vx * .65, y: current.vy * .65 };
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const flip = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (ignoreClick.current && event.detail !== 0) { ignoreClick.current = false; return; }
    ignoreClick.current = false;
    setFlipped(value => !value);
  };

  return <div className="lanyard-panel" aria-label="Interactive personal ID badge">
    <div className="lanyard-backdrop" aria-hidden="true"><div className="lanyard-arch"/><div className="lanyard-halo"/></div>
    <div className="lanyard-stage" ref={stage}>
      <canvas ref={canvas} className="lanyard-ribbon" aria-hidden="true"/>
      <button ref={badge} type="button" className={`lanyard-badge${dragging ? ' is-dragging' : ''}`} aria-label={flipped ? 'Flip ID card to portrait' : 'Flip ID card to details'} aria-pressed={flipped} onDragStart={event => event.preventDefault()} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd} onClick={flip}>
        <span className="badge-clip" aria-hidden="true"><span/><i/></span>
        <span className="badge-tilt">
          <span className={`badge-flip${flipped ? ' flipped' : ''}`}>
            <span className="badge-face badge-front" aria-hidden={flipped}>
              <span className="badge-header"><span className="badge-emblem"><Sparkles size={14}/></span><span>Personal ID</span><span className="badge-header-dot"/></span>
              <Portrait className="badge-portrait"/>
              <span className="badge-name">{profile.name}</span>
              <span className="badge-role">Software & AI Developer</span>
              <span className="badge-footer"><span>Computer Science</span><span>LK</span></span>
            </span>
            <span className="badge-face badge-back" aria-hidden={!flipped}>
              <span className="badge-back-mark"><Sparkles size={25}/></span>
              <span className="badge-back-title">{profile.name}</span>
              <span className="badge-back-subtitle">Aspiring Software Engineer</span>
              <span className="badge-back-rule"/>
              <span className="badge-back-detail"><GraduationCap size={16}/>{profile.university}</span>
              <span className="badge-back-detail"><MapPin size={16}/>{profile.location}</span>
              <span className="badge-back-skills">AI · ML · Full-stack · AWS</span>
              <span className="badge-back-footer">Always learning.</span>
            </span>
          </span>
        </span>
      </button>
    </div>
    <div className="lanyard-hint"><ArrowLeftRight size={14}/> <span className="drag-hint">Drag to swing · </span>Tap to flip</div>
  </div>;
}


