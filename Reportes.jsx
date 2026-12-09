import { useState } from 'react';
import { useDB } from '../store';
import { Card, inp, Title, Table, Empty, T, Btn } from '../ui';
import { money, clasif, csv } from '../logic';

export default function Reportes() {
  const { db } = useDB();
  const [d, setD] = useState(''), [h, setH] = useState('');
  const en = (f) => (!d || f.slice(0, 10) >= d) && (!h || f.slice(0, 10) <= h);
  const compras = db.compras.filter((c) => en(c.fecha));
  const canjes = db.canjes.filter((c) => en(c.fecha));
  const ids = new Set(compras.map((c) => c.id));
  const ventas = compras.reduce((s, c) => s + c.total, 0);
  const prod = Object.entries(db.detalles.filter((x) => ids.has(x.compraId)).reduce((m, x) => ((m[x.nombre] = (m[x.nombre] || 0) + x.cantidad), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const rew = Object.entries(canjes.reduce((m, c) => ((m[c.recompensa] = (m[c.recompensa] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  const cl = db.clientes.map((c) => { const n = compras.filter((x) => x.clienteId === c.id).length; return { ...c, n, tipo: clasif(n), importe: compras.filter((x) => x.clienteId === c.id).reduce((s, x) => s + x.total, 0) }; });
  const cnt = (t) => cl.filter((c) => c.tipo === t).length;
  const nuevos = db.clientes.filter((c) => en(c.fechaRegistro)).length;
  const KV = ({ k, v }) => <div className="flex justify-between py-1 border-b border-crema text-sm"><span>{k}</span><b>{v}</b></div>;
  return (
    <>
      <Title right={<><Btn v="ghost" onClick={() => csv('reporte-clientes.csv', cl.map((c) => ({ Codigo: c.codigo, Cliente: `${c.nombres} ${c.apellidos}`, Celular: c.celular, Compras: c.n, Importe: c.importe.toFixed(2), Clasificacion: c.tipo, Puntos: c.puntos })))}>CSV clientes</Btn><Btn v="ghost" onClick={() => csv('reporte-compras.csv', compras.map((c) => ({ Codigo: c.codigo, Fecha: c.fecha, Total: c.total, Puntos: c.puntos })))}>CSV compras</Btn></>}>Reportes</Title>
      <Card className="mb-4 grid sm:grid-cols-2 gap-2"><label className="text-sm">Desde<input type="date" className={inp} value={d} onChange={(e) => setD(e.target.value)} /></label><label className="text-sm">Hasta<input type="date" className={inp} value={h} onChange={(e) => setH(e.target.value)} /></label></Card>
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <Card><b>A. Clientes</b><KV k="Total de clientes" v={db.clientes.length} /><KV k="Clientes nuevos (en el periodo)" v={nuevos} /><KV k="Clientes frecuentes y muy frecuentes" v={cnt('Frecuente') + cnt('Muy frecuente')} /><KV k="Clientes inactivos" v={db.clientes.filter((c) => c.estado === 'inactivo').length} /></Card>
        <Card><b>B. Compras</b><KV k="Número de compras" v={compras.length} /><KV k="Ventas totales" v={money(ventas)} /><KV k="Ticket promedio" v={money(compras.length ? ventas / compras.length : 0)} />
          <p className="text-sm mt-2 font-medium">Productos más vendidos</p>{prod.length ? prod.map(([n, q]) => <KV key={n} k={n} v={`${q} und.`} />) : <p className="text-sm text-cafe">Sin datos</p>}</Card>
        <Card><b>C. Fidelización</b><KV k="Puntos acumulados" v={compras.reduce((s, c) => s + c.puntos, 0)} /><KV k="Puntos canjeados" v={canjes.reduce((s, c) => s + c.puntos, 0)} />
          <p className="text-sm mt-2 font-medium">Recompensas más solicitadas</p>{rew.length ? rew.map(([n, q]) => <KV key={n} k={n} v={q} />) : <p className="text-sm text-cafe">Sin canjes</p>}
          <p className="text-sm mt-2 font-medium">Clientes con más puntos</p>{[...db.clientes].sort((a, b) => b.puntos - a.puntos).slice(0, 3).map((c) => <KV key={c.id} k={`${c.nombres} ${c.apellidos}`} v={c.puntos} />)}</Card>
        <Card><b>D. Segmentación por frecuencia</b>
          {['Nuevo', 'Ocasional', 'Frecuente', 'Muy frecuente', 'Sin compras'].map((t) => <KV key={t} k={t} v={cnt(t)} />)}
          <p className="text-xs text-cafe mt-2">Nuevo: 1 compra · Ocasional: 2 · Frecuente: 3–5 · Muy frecuente: más de 5. Se recalcula automáticamente.</p></Card>
      </div>
      <Card><b>Detalle por cliente</b>
        <Table head={['Cliente', 'Compras', 'Importe', 'Clasificación']}>{cl.length ? cl.sort((a, b) => b.n - a.n).map((c) => <tr key={c.id}><td className={T.td}>{c.nombres} {c.apellidos}</td><td className={T.td}>{c.n}</td><td className={T.td}>{money(c.importe)}</td><td className={T.td}>{c.tipo}</td></tr>) : <Empty cols={4} />}</Table></Card>
    </>
  );
}
