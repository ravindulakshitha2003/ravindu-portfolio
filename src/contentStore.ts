import { useEffect, useState } from 'react';
import { achievements, projects, type Achievement, type Project } from './content';

export type PortfolioContent = { projects: Project[]; achievements: Achievement[] };
const initialContent: PortfolioContent = { projects, achievements };
const DATABASE = 'ravindu-portfolio';
const STORE = 'content';
const KEY = 'portfolio';
const CHANGE_EVENT = 'portfolio-content-changed';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => { request.result.createObjectStore(STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Unable to open local storage.'));
    request.onblocked = () => reject(new Error('Close other portfolio tabs and try again.'));
  });
}

export async function readContent(): Promise<PortfolioContent> {
  const database = await openDatabase();
  try {
    return await new Promise<PortfolioContent>((resolve, reject) => {
      const request = database.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
      request.onsuccess = () => resolve(request.result ?? initialContent);
      request.onerror = () => reject(request.error || new Error('Unable to read portfolio content.'));
    });
  } finally { database.close(); }
}

// Apply each change against the latest saved version in a single transaction.
async function updateContent(change: (content: PortfolioContent) => PortfolioContent): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE, 'readwrite');
      const store = transaction.objectStore(STORE);
      const request = store.get(KEY);
      request.onsuccess = () => {
        try { store.put(change(request.result ?? initialContent), KEY); }
        catch (error) { transaction.abort(); reject(error); }
      };
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error || new Error('The change could not be saved.'));
      transaction.onerror = () => reject(transaction.error || new Error('The change could not be saved.'));
    });
  } finally { database.close(); }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel(CHANGE_EVENT);
    channel.postMessage('updated');
    channel.close();
  }
}

export async function saveProject(project: Project): Promise<void> {
  await updateContent(content => {
    const existing = content.projects.some(item => item.id === project.id);
    const list = existing ? content.projects.map(item => item.id === project.id ? project : item) : [project, ...content.projects];
    return { ...content, projects: list.map(item => project.featured && item.id !== project.id ? { ...item, featured: false } : item) };
  });
}

export async function saveAchievement(achievement: Achievement): Promise<void> {
  await updateContent(content => ({
    ...content,
    achievements: content.achievements.some(item => item.id === achievement.id)
      ? content.achievements.map(item => item.id === achievement.id ? achievement : item)
      : [achievement, ...content.achievements],
  }));
}

export async function deleteProject(id: string): Promise<void> {
  await updateContent(content => ({ ...content, projects: content.projects.filter(item => item.id !== id) }));
}

export async function deleteAchievement(id: string): Promise<void> {
  await updateContent(content => ({ ...content, achievements: content.achievements.filter(item => item.id !== id) }));
}

export function newContentId(): string {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), number => number.toString(16).padStart(8, '0')).join('');
}

export function usePortfolioContent() {
  const [content, setContent] = useState(initialContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    let version = 0;
    const refresh = async () => {
      const current = ++version;
      try {
        const result = await readContent();
        if (active && current === version) { setContent(result); setError(''); }
      } catch {
        if (active && current === version) setError('Local portfolio storage is unavailable. Please check your browser storage settings.');
      } finally {
        if (active && current === version) setLoading(false);
      }
    };
    void refresh();
    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener('focus', refresh);
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANGE_EVENT) : undefined;
    channel?.addEventListener('message', refresh);
    return () => {
      active = false;
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener('focus', refresh);
      channel?.close();
    };
  }, []);
  return { content, loading, error };
}
