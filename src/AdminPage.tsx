import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, Check, ChevronRight, Eye, EyeOff, ImagePlus, LockKeyhole, LogOut, Plus, Pencil, Trash2, Trophy, X } from 'lucide-react';
import { ContentImage } from './ContentImage';
import { profile, type Achievement, type Project } from './content';
import { deleteAchievement, deleteProject, newContentId, saveAchievement, saveProject, usePortfolioContent } from './contentStore';
import './admin.css';

const SESSION_KEY = 'ravindu-portfolio-admin-preview';
const DEMO_USERNAME = 'admin';
const DEMO_PASSWORD = 'portfolio123';

type Section = 'projects' | 'achievements';
type Editor = { kind: 'projects'; item?: Project } | { kind: 'achievements'; item?: Achievement };
type DeleteTarget = { kind: Section; id: string; title: string };

function isWebUrl(value: string): boolean {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); }
  catch { return false; }
}

function isImageSource(value: string): boolean {
  return !value || value.startsWith('/projects/') || value.startsWith('data:image/') || isWebUrl(value);
}

function readImage(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) return Promise.reject(new Error('Choose a JPG, PNG, WebP or GIF image.'));
  if (file.size > 5 * 1024 * 1024) return Promise.reject(new Error('Choose an image smaller than 5 MB.'));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read this image.'));
    reader.onload = () => {
      const source = String(reader.result);
      const image = new Image();
      image.onload = () => resolve(source);
      image.onerror = () => reject(new Error('This file is not a readable image.'));
      image.src = source;
    };
    reader.readAsDataURL(file);
  });
}

function ImageField({ value, alt, onChange, onAltChange, onBusyChange }: { value: string; alt: string; onChange: (value: string) => void; onAltChange: (value: string) => void; onBusyChange: (busy: boolean) => void }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const version = useRef(0);
  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const request = ++version.current;
    setError(''); setLoading(true); onBusyChange(true);
    try {
      const image = await readImage(file);
      if (version.current === request) onChange(image);
    } catch (failure) {
      if (version.current === request) setError(failure instanceof Error ? failure.message : 'Unable to upload image.');
    } finally {
      if (version.current === request) { setLoading(false); onBusyChange(false); }
    }
    event.target.value = '';
  };
  const changeSource = (source: string) => {
    version.current++;
    setError(''); setLoading(false); onBusyChange(false); onChange(source);
  };
  return <fieldset className="editor-image-field">
    <legend>Image</legend>
    <div className="editor-image-area">
      <ContentImage src={isImageSource(value) ? value : undefined} alt={alt || 'Image preview'} className="editor-image-preview"/>
      <div className="editor-image-actions">
        <label className="secondary-button upload-button"><ImagePlus size={17}/> {loading ? 'Reading image…' : 'Upload image'}<input aria-label="Upload image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleFile} disabled={loading}/></label>
        <small>JPG, PNG, WebP or GIF. Up to 5 MB.</small>
        {value && <button className="editor-text-button" type="button" onClick={() => changeSource('')}>Remove image</button>}
      </div>
    </div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <label className="editor-field">Image URL (optional)<input type="url" placeholder="https://example.com/image.jpg" value={value.startsWith('data:') || value.startsWith('/') ? '' : value} onChange={event => changeSource(event.target.value)}/></label>
    <label className="editor-field">Image description (optional)<input value={alt} onChange={event => onAltChange(event.target.value)} placeholder="Describe the image for accessibility"/></label>
  </fieldset>;
}

function ProjectEditor({ item, onSaved, onCancel, onSaving }: { item?: Project; onSaved: () => void; onCancel: () => void; onSaving: (busy: boolean) => void }) {
  const [draft, setDraft] = useState<Project>(() => item ? { ...item, links: item.links.map(link => ({ ...link })) } : { id: newContentId(), name: '', category: '', description: '', detail: '', tags: [], cover: '', coverAlt: '', links: [], featured: false, status: '' });
  const [tags, setTags] = useState(draft.tags.join(', '));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const setField = <Key extends keyof Project>(key: Key, value: Project[Key]) => setDraft(previous => ({ ...previous, [key]: value }));
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const name = draft.name.trim(); const category = draft.category.trim(); const description = draft.description.trim();
    if (!name || !category || !description) { setError('Enter a project name, category and description.'); return; }
    if (!isImageSource(draft.cover.trim())) { setError('Enter a valid image URL or upload an image.'); return; }
    const links = draft.links.filter(link => link.label.trim() || link.url.trim());
    if (links.some(link => !isWebUrl(link.url.trim()))) { setError('Every project link needs a valid HTTP or HTTPS URL.'); return; }
    setSaving(true); onSaving(true);
    try {
      await saveProject({ ...draft, name, category, description, detail: draft.detail.trim() || description, tags: Array.from(new Set(tags.split(',').map(tag => tag.trim()).filter(Boolean))), status: draft.status?.trim(), cover: draft.cover.trim(), coverAlt: draft.coverAlt.trim() || name, links: links.map(link => ({ label: link.label.trim() || 'Project link', url: link.url.trim() })) });
      onSaved();
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to save this project.'); }
    finally { setSaving(false); onSaving(false); }
  };
  return <form onSubmit={save} className="editor-form">
    <div className="editor-grid">
      <label className="editor-field">Project name<input required autoFocus value={draft.name} onChange={event => setField('name', event.target.value)} placeholder="My new project"/></label>
      <label className="editor-field">Category<input required value={draft.category} onChange={event => setField('category', event.target.value)} placeholder="AI, full-stack, mobile…"/></label>
    </div>
    <label className="editor-field">Short description<textarea required rows={3} value={draft.description} onChange={event => setField('description', event.target.value)} placeholder="Summarize the project"/></label>
    <label className="editor-field">Project overview<textarea rows={4} value={draft.detail} onChange={event => setField('detail', event.target.value)} placeholder="What did you build? How does it work?"/></label>
    <div className="editor-grid">
      <label className="editor-field">Technologies<input value={tags} onChange={event => setTags(event.target.value)} placeholder="React, Python, AWS"/><small>Separate each technology with a comma.</small></label>
      <label className="editor-field">Status (optional)<input value={draft.status || ''} onChange={event => setField('status', event.target.value)} placeholder="Prototype, In progress, Completed"/></label>
    </div>
    <ImageField value={draft.cover} alt={draft.coverAlt} onChange={value => setField('cover', value)} onAltChange={value => setField('coverAlt', value)} onBusyChange={setImageBusy}/>
    <fieldset className="editor-links"><legend>Project links</legend>{draft.links.map((link, index) => <div className="editor-link-row" key={index}>
      <label className="editor-field">Label<input value={link.label} placeholder="GitHub" onChange={event => setField('links', draft.links.map((entry, i) => i === index ? { ...entry, label: event.target.value } : entry))}/></label>
      <label className="editor-field">URL<input type="url" value={link.url} placeholder="https://github.com/…" onChange={event => setField('links', draft.links.map((entry, i) => i === index ? { ...entry, url: event.target.value } : entry))}/></label>
      <button type="button" className="admin-icon-button danger" aria-label={`Remove link ${index + 1}`} onClick={() => setField('links', draft.links.filter((_, i) => i !== index))}><Trash2 size={17}/></button>
    </div>)}<button className="editor-text-button" type="button" onClick={() => setField('links', [...draft.links, { label: '', url: '' }])}><Plus size={16}/> Add a link</button></fieldset>
    <label className="featured-checkbox"><input type="checkbox" checked={!!draft.featured} onChange={event => setField('featured', event.target.checked)}/><span><b>Featured project</b><small>Show this project in the large featured card at the top of your portfolio.</small></span></label>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="editor-footer"><button className="secondary-button" type="button" onClick={onCancel} disabled={saving}>Cancel</button><button className="primary-button" type="submit" disabled={saving || imageBusy}>{saving ? 'Saving…' : 'Save project'} <Check size={17}/></button></div>
  </form>;
}

function AchievementEditor({ item, onSaved, onCancel, onSaving }: { item?: Achievement; onSaved: () => void; onCancel: () => void; onSaving: (busy: boolean) => void }) {
  const [draft, setDraft] = useState<Achievement>(() => item ? { ...item } : { id: newContentId(), title: '', role: '', organizer: '', year: String(new Date().getFullYear()), description: '', link: '', image: '', imageAlt: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imageBusy, setImageBusy] = useState(false);
  const setField = <Key extends keyof Achievement>(key: Key, value: Achievement[Key]) => setDraft(previous => ({ ...previous, [key]: value }));
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError('');
    const title = draft.title.trim(); const role = draft.role.trim(); const organizer = draft.organizer.trim(); const year = draft.year.trim(); const description = draft.description.trim();
    if (!title || !role || !organizer || !year || !description) { setError('Complete all required achievement fields.'); return; }
    if (draft.link?.trim() && !isWebUrl(draft.link.trim())) { setError('Enter a valid HTTP or HTTPS link.'); return; }
    if (!isImageSource(draft.image?.trim() || '')) { setError('Enter a valid image URL or upload an image.'); return; }
    setSaving(true); onSaving(true);
    try { await saveAchievement({ ...draft, title, role, organizer, year, description, link: draft.link?.trim(), image: draft.image?.trim(), imageAlt: draft.imageAlt?.trim() || title }); onSaved(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to save this achievement.'); }
    finally { setSaving(false); onSaving(false); }
  };
  return <form className="editor-form" onSubmit={save}>
    <div className="editor-grid"><label className="editor-field">Title<input required autoFocus value={draft.title} onChange={event => setField('title', event.target.value)} placeholder="Competition or achievement"/></label><label className="editor-field">Role or result<input required value={draft.role} onChange={event => setField('role', event.target.value)} placeholder="Winner, finalist, participant…"/></label></div>
    <div className="editor-grid"><label className="editor-field">Organizer<input required value={draft.organizer} onChange={event => setField('organizer', event.target.value)} placeholder="Organizer or institution"/></label><label className="editor-field">Date or year<input required value={draft.year} onChange={event => setField('year', event.target.value)} placeholder="2026 or June 2026"/></label></div>
    <label className="editor-field">Description<textarea required rows={4} value={draft.description} onChange={event => setField('description', event.target.value)} placeholder="What did you achieve or learn?"/></label>
    <ImageField value={draft.image || ''} alt={draft.imageAlt || ''} onChange={value => setField('image', value)} onAltChange={value => setField('imageAlt', value)} onBusyChange={setImageBusy}/>
    <label className="editor-field">Event or LinkedIn link (optional)<input type="url" value={draft.link || ''} onChange={event => setField('link', event.target.value)} placeholder="https://…"/></label>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="editor-footer"><button className="secondary-button" type="button" onClick={onCancel} disabled={saving}>Cancel</button><button className="primary-button" type="submit" disabled={saving || imageBusy}>{saving ? 'Saving…' : 'Save achievement'} <Check size={17}/></button></div>
  </form>;
}

function EditorDialog({ editor, onClose, onSaved }: { editor: Editor; onClose: () => void; onSaved: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const cancel = () => { if (!saving) onClose(); };
  const title = `${editor.item ? 'Edit' : 'Add'} ${editor.kind === 'projects' ? 'project' : 'achievement'}`;
  return <dialog ref={dialog} className="admin-dialog" aria-labelledby="editor-title" onCancel={event => { event.preventDefault(); cancel(); }} onClick={event => { if (event.target === dialog.current) cancel(); }}>
    <div className="admin-dialog-header"><div><h2 id="editor-title">{title}</h2><p>Update the content displayed on your portfolio.</p></div><button className="admin-icon-button" type="button" onClick={cancel} disabled={saving} aria-label="Close editor"><X size={22}/></button></div>
    {editor.kind === 'projects' ? <ProjectEditor item={editor.item} onCancel={cancel} onSaved={onSaved} onSaving={setSaving}/> : <AchievementEditor item={editor.item} onCancel={cancel} onSaved={onSaved} onSaving={setSaving}/>}
  </dialog>;
}

function DeleteDialog({ target, onClose, onDeleted }: { target: DeleteTarget; onClose: () => void; onDeleted: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  const remove = async () => {
    setBusy(true); setError('');
    try { await (target.kind === 'projects' ? deleteProject(target.id) : deleteAchievement(target.id)); onDeleted(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to remove this item.'); setBusy(false); }
  };
  return <dialog ref={dialog} className="admin-dialog delete-dialog" aria-labelledby="delete-title" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="delete-dialog-content"><span className="delete-warning-icon"><Trash2 size={24}/></span><h2 id="delete-title">Delete {target.title}?</h2><p>This will remove the item from your portfolio on this browser.</p>{error && <p className="admin-error" role="alert">{error}</p>}<div className="editor-footer"><button className="secondary-button" disabled={busy} onClick={onClose}>Cancel</button><button className="delete-button" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete item'}</button></div></div>
  </dialog>;
}

function Brand() { return <a className="brand" href="/"><span className="brand-symbol">{profile.firstName.charAt(0)}.</span><span>{profile.firstName}<span className="brand-period">.</span></span></a>; }

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const login = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (username.trim() === DEMO_USERNAME && password === DEMO_PASSWORD) onLogin();
    else setError('Incorrect username or password.');
  };
  return <main className="admin-login-page">
    <div className="admin-login-header"><Brand/><a className="admin-back-link" href="/"><ArrowLeft size={16}/> Portfolio</a></div>
    <section className="admin-login-card"><span className="admin-login-icon"><LockKeyhole size={24}/></span><h1>Portfolio admin</h1><p>Sign in to manage your projects and achievements.</p>
      <form className="editor-form" onSubmit={login}>
        <label className="editor-field">Username<input required autoComplete="username" value={username} onChange={event => { setUsername(event.target.value); setError(''); }} placeholder="Enter username"/></label>
        <label className="editor-field">Password<span className="password-field"><input required autoComplete="current-password" type={showPassword ? 'text' : 'password'} value={password} onChange={event => { setPassword(event.target.value); setError(''); }} placeholder="Enter password"/><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></span></label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="primary-button admin-login-submit" type="submit">Sign in <ChevronRight size={18}/></button>
      </form>
      <div className="mock-login-info"><strong>Local demo</strong><p>Username <code>{DEMO_USERNAME}</code><br/>Password <code>{DEMO_PASSWORD}</code></p><small>This preview uses browser-only sign-in and storage.</small></div>
    </section>
  </main>;
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { content, loading, error } = usePortfolioContent();
  const [section, setSection] = useState<Section>('projects');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [notice, setNotice] = useState('');
  const isProjects = section === 'projects';
  const add = () => setEditor(isProjects ? { kind: 'projects' } : { kind: 'achievements' });
  const saved = () => { setEditor(null); setNotice(isProjects ? 'Project saved to your portfolio.' : 'Achievement saved to your portfolio.'); };
  const deleted = () => { setDeleteTarget(null); setNotice(isProjects ? 'Project deleted.' : 'Achievement deleted.'); };
  const switchSection = (value: Section) => { setSection(value); setNotice(''); };
  return <div className="admin-dashboard">
    <header className="admin-header"><div className="admin-brand"><Brand/><span className="admin-brand-divider"/><span>Admin</span></div><div className="admin-header-actions"><a href="/" className="secondary-button" target="_blank" rel="noreferrer">View portfolio <ArrowUpRight size={16}/></a><button className="admin-logout" type="button" onClick={onLogout}><LogOut size={17}/> <span>Sign out</span></button></div></header>
    <div className="admin-shell">
      <aside className="admin-sidebar"><span className="admin-sidebar-label">Content</span><nav aria-label="Admin navigation"><button onClick={() => switchSection('projects')} className={isProjects ? 'active' : ''} aria-current={isProjects ? 'page' : undefined}><BriefcaseBusiness size={19}/> Projects <span>{content.projects.length}</span></button><button onClick={() => switchSection('achievements')} className={!isProjects ? 'active' : ''} aria-current={!isProjects ? 'page' : undefined}><Trophy size={19}/> Achievements <span>{content.achievements.length}</span></button></nav><div className="sidebar-local-status"><span/> Local preview</div></aside>
      <main className="admin-main"><div className="admin-page-head"><div><span className="eyebrow">Portfolio content</span><h1>{isProjects ? 'Projects' : 'Achievements'}</h1><p>{isProjects ? 'Manage the projects displayed on your portfolio.' : 'Manage your competitions, awards and activities.'}</p></div><button className="primary-button" onClick={add} disabled={loading || !!error}><Plus size={19}/> {isProjects ? 'Add project' : 'Add achievement'}</button></div>
        <div className="admin-overview"><button className={`admin-stat${isProjects ? ' selected' : ''}`} onClick={() => switchSection('projects')}><span className="admin-stat-icon"><BriefcaseBusiness size={21}/></span><span><small>Projects</small><strong>{content.projects.length}</strong></span><ChevronRight size={16}/></button><button className={`admin-stat${!isProjects ? ' selected' : ''}`} onClick={() => switchSection('achievements')}><span className="admin-stat-icon"><Trophy size={21}/></span><span><small>Achievements</small><strong>{content.achievements.length}</strong></span><ChevronRight size={16}/></button></div>
        {notice && <div className="admin-notice" role="status"><Check size={17}/>{notice}<button aria-label="Dismiss notification" onClick={() => setNotice('')}><X size={17}/></button></div>}
        {error && <p className="admin-error" role="alert">{error}</p>}
        <section className="admin-list-panel" aria-labelledby="content-list-title"><div className="admin-list-head"><h2 id="content-list-title">All {section}</h2><span>{isProjects ? content.projects.length : content.achievements.length} items</span></div>
          {loading ? <p className="admin-empty">Loading your content…</p> : (isProjects ? content.projects.length : content.achievements.length) === 0 ? <div className="admin-empty"><p>No {section} yet.</p><button className="secondary-button" onClick={add} disabled={!!error}><Plus size={16}/> Add your first {isProjects ? 'project' : 'achievement'}</button></div> : <div className="admin-list">
            {isProjects ? content.projects.map(project => <article className="admin-list-row" key={project.id}><ContentImage src={project.cover} alt={project.coverAlt || project.name} className="admin-row-image"/><div className="admin-row-info"><h3>{project.name}{project.featured && <span className="admin-featured-tag">Featured</span>}</h3><p>{project.category}</p><div className="admin-row-tags">{project.tags.slice(0, 3).map(tag => <span key={tag}>{tag}</span>)}</div></div><div className="admin-row-actions"><button className="admin-icon-button" aria-label={`Edit ${project.name}`} disabled={!!error} onClick={() => setEditor({ kind: 'projects', item: project })}><Pencil size={18}/></button><button className="admin-icon-button danger" aria-label={`Delete ${project.name}`} disabled={!!error} onClick={() => setDeleteTarget({ kind: 'projects', id: project.id, title: project.name })}><Trash2 size={18}/></button></div></article>) : content.achievements.map(achievement => <article className="admin-list-row" key={achievement.id}>{achievement.image ? <ContentImage src={achievement.image} alt={achievement.imageAlt || achievement.title} className="admin-row-image"/> : <div className="admin-row-image admin-achievement-icon"><Trophy size={27}/></div>}<div className="admin-row-info"><h3>{achievement.title}</h3><p>{achievement.role}</p><small>{achievement.organizer} · {achievement.year}</small></div><div className="admin-row-actions"><button className="admin-icon-button" aria-label={`Edit ${achievement.title}`} disabled={!!error} onClick={() => setEditor({ kind: 'achievements', item: achievement })}><Pencil size={18}/></button><button className="admin-icon-button danger" aria-label={`Delete ${achievement.title}`} disabled={!!error} onClick={() => setDeleteTarget({ kind: 'achievements', id: achievement.id, title: achievement.title })}><Trash2 size={18}/></button></div></article>)}
          </div>}
        </section><p className="admin-local-note">Changes are saved in this browser and reflected in your local portfolio preview.</p>
      </main>
    </div>
    {editor && <EditorDialog editor={editor} onClose={() => setEditor(null)} onSaved={saved}/>}
    {deleteTarget && <DeleteDialog target={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={deleted}/>}
  </div>;
}

export function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(() => { try { return sessionStorage.getItem(SESSION_KEY) === 'signed-in'; } catch { return false; } });
  useEffect(() => { document.title = `${profile.firstName} — Portfolio Admin`; }, []);
  const setSession = (active: boolean) => {
    try { if (active) sessionStorage.setItem(SESSION_KEY, 'signed-in'); else sessionStorage.removeItem(SESSION_KEY); } catch { /* The demo can still be used for this page session. */ }
    setLoggedIn(active);
  };
  return loggedIn ? <AdminDashboard onLogout={() => setSession(false)}/> : <AdminLogin onLogin={() => setSession(true)}/>;
}
