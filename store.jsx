import { createContext, useContext, useState } from 'react';
import { KEY, seedDb } from './logic';

const Ctx = createContext();
export const useDB = () => useContext(Ctx);

function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch { /* usa demo */ }
  const d = seedDb();
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* sin almacenamiento */ }
  return d;
}

export function DBProvider({ children }) {
  const [db, setDb] = useState(load);
  const [toast, setToast] = useState(null);
  const notify = (m, ok = true) => { setToast({ m, ok }); setTimeout(() => setToast(null), 3500); };
  // run(fn, mensaje): aplica una operación pura sobre db, la persiste y notifica. Devuelve true/false.
  const run = (fn, okMsg) => {
    try {
      const n = fn(db);
      try { localStorage.setItem(KEY, JSON.stringify(n)); }
      catch { throw new Error('No se pudo guardar: el almacenamiento del navegador está lleno o bloqueado.'); }
      setDb(n); if (okMsg) notify(okMsg); return true;
    } catch (e) { notify(e.message, false); return false; }
  };
  return (
    <Ctx.Provider value={{ db, run, notify }}>
      {children}
      {toast && <div className={`fixed bottom-4 right-4 z-[60] fade px-4 py-3 rounded-xl shadow-lg text-white text-sm ${toast.ok ? 'bg-green-700' : 'bg-red-600'}`}>{toast.m}</div>}
    </Ctx.Provider>
  );
}
