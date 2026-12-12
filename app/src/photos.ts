import { useEffect, useState } from 'react';
import { api, SERVER } from './store';

export type Photo = { id: string; by: string; dateId: string | null; achId: string | null; place: string | null; at: string; url: string };

// Уменьшаем фото на телефоне: длинная сторона до 1600 px, JPEG ~80%.
export async function compress(file: File): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file);
  });
  const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  return c.toDataURL('image/jpeg', 0.8);
}

// Демо без сервера: фото живут в localStorage, чтобы можно было потрогать.
const LKEY = 'vdvoem-photos';
const loadLocal = (): Photo[] => { try { return JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch { return []; } };
const saveLocal = (p: Photo[]) => { try { localStorage.setItem(LKEY, JSON.stringify(p.slice(0, 30))); } catch { /* полно */ } };

let cache: Photo[] | null = null;
const subs = new Set<(p: Photo[]) => void>();
const set = (p: Photo[]) => { cache = p; subs.forEach(f => f(p)); };

export function usePhotos() {
  const [list, setList] = useState<Photo[]>(cache ?? []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    subs.add(setList);
    if (!cache) { if (SERVER) api('/api/photos').then(r => set(r.photos)).catch(e => setErr(e.message)); else set(loadLocal()); }
    return () => { subs.delete(setList); };
  }, []);
  const add = async (file: File, meta: { dateId?: string; achId?: string; place?: string; by: string }) => {
    setBusy(true); setErr('');
    try {
      const data = await compress(file);
      if (SERVER) set((await api('/api/photo', { data, dateId: meta.dateId, place: meta.place })).photos);
      else { const p = [{ id: crypto.randomUUID(), by: meta.by, dateId: meta.dateId ?? null, achId: meta.achId ?? null, place: meta.place ?? null, at: new Date().toISOString(), url: data }, ...(cache ?? [])]; saveLocal(p); set(p); }
    } catch (e: any) { setErr(e.message || 'Не получилось загрузить фото'); } finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    if (SERVER) set((await api('/api/photo/delete', { id })).photos);
    else { const p = (cache ?? []).filter(x => x.id !== id); saveLocal(p); set(p); }
  };
  return { list, add, remove, busy, err };
}
