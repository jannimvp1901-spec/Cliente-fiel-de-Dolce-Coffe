import { useState } from 'react';
import { X } from 'lucide-react';

export const Card = ({ className = '', children }) => <div className={`bg-white rounded-2xl shadow-sm border border-crema p-4 fade ${className}`}>{children}</div>;
export const Btn = ({ v = 'primary', className = '', ...p }) => {
  const s = { primary: 'bg-cafe text-white hover:bg-marron', gold: 'bg-dorado text-marron hover:brightness-95', ghost: 'bg-crema text-marron hover:bg-[#eadcc6]', danger: 'bg-red-600 text-white hover:bg-red-700' }[v];
  return <button {...p} className={`px-3 py-2 rounded-xl text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed ${s} ${className}`} />;
};
export const inp = 'mt-1 w-full rounded-xl border border-crema bg-beige px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-dorado';
export const Field = ({ label, children }) => <label className="block text-sm text-cafe mb-3"><span className="font-medium">{label}</span>{children}</label>;
export const T = { th: 'text-left p-2 text-cafe font-medium whitespace-nowrap', td: 'p-2 border-t border-crema' };
export const Table = ({ head, children }) => (
  <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr>{head.map((h) => <th key={h} className={T.th}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
);
export const Empty = ({ cols, text = 'Sin registros' }) => <tr><td colSpan={cols} className="p-4 text-center text-cafe/70">{text}</td></tr>;
export const Badge = ({ children, tone = 'crema' }) => <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${{ crema: 'bg-crema text-marron', ok: 'bg-green-100 text-green-800', off: 'bg-red-100 text-red-700', gold: 'bg-dorado/30 text-marron' }[tone]}`}>{children}</span>;
export const Stat = ({ icon: I, label, value }) => (
  <Card className="flex items-center gap-3"><div className="p-3 rounded-xl bg-crema text-cafe"><I size={22} /></div><div><div className="text-xs text-cafe">{label}</div><div className="text-xl font-bold">{value}</div></div></Card>
);
export const Progress = ({ pct }) => <div className="h-2 rounded-full bg-crema overflow-hidden"><div className="h-full bg-dorado transition-all" style={{ width: `${Math.min(100, pct)}%` }} /></div>;
export const Title = ({ children, right }) => <div className="flex flex-wrap items-center justify-between gap-2 mb-4"><h2 className="text-2xl font-bold">{children}</h2><div className="flex gap-2 flex-wrap">{right}</div></div>;

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`bg-white rounded-2xl shadow-xl w-full ${wide ? 'max-w-3xl' : 'max-w-md'} max-h-[90vh] overflow-auto p-5 fade`}>
        <div className="flex justify-between items-center mb-4"><h3 className="text-lg font-semibold">{title}</h3><button onClick={onClose} aria-label="Cerrar"><X size={20} /></button></div>
        {children}
      </div>
    </div>
  );
}
export function Confirm({ title, text, onOk, onCancel, label = 'Confirmar', danger }) {
  const [busy, setBusy] = useState(false); // evita registrar dos veces la misma operación
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm mb-5">{text}</p>
      <div className="flex justify-end gap-2">
        <Btn v="ghost" onClick={onCancel}>Cancelar</Btn>
        <Btn v={danger ? 'danger' : 'primary'} disabled={busy} onClick={() => { setBusy(true); onOk(); onCancel(); }}>{label}</Btn>
      </div>
    </Modal>
  );
}
