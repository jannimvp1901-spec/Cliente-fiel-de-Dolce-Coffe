import { useState } from 'react';
import { useDB } from '../store';
import { Card, inp, Title, Table, Empty, T, Badge, Btn } from '../ui';
import { fdate, nombre, csv } from '../logic';

export default function Historial() {
  const { db } = useDB();
  const [f, setF] = useState({ cid: '', tipo: '', d: '', h: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const rows = db.movimientos
    .filter((m) => (!f.cid || m.clienteId === f.cid) && (!f.tipo || m.tipo === f.tipo) && (!f.d || m.fecha.slice(0, 10) >= f.d) && (!f.h || m.fecha.slice(0, 10) <= f.h))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
    <>
      <Title right={<Btn v="ghost" onClick={() => csv('historial.csv', rows.map((m) => ({ Codigo: m.codigo, Fecha: fdate(m.fecha), Cliente: nombre(db, m.clienteId), Tipo: m.tipo, Descripcion: m.descripcion, Puntos: m.puntos, Saldo: m.saldo })))}>Exportar CSV</Btn>}>Historial de movimientos</Title>
      <Card>
        <div className="grid sm:grid-cols-4 gap-2 mb-3">
          <select className={inp} value={f.cid} onChange={set('cid')}><option value="">Todos los clientes</option>{db.clientes.map((c) => <option key={c.id} value={c.id}>{c.nombres} {c.apellidos}</option>)}</select>
          <select className={inp} value={f.tipo} onChange={set('tipo')}><option value="">Todos los tipos</option><option value="compra">Compras</option><option value="canje">Canjes</option><option value="ajuste">Ajustes</option></select>
          <input type="date" className={inp} value={f.d} onChange={set('d')} /><input type="date" className={inp} value={f.h} onChange={set('h')} />
        </div>
        <Table head={['Fecha', 'Cliente', 'Tipo', 'Descripción', 'Puntos', 'Saldo resultante']}>
          {rows.length ? rows.map((m) => <tr key={m.id}><td className={T.td}>{fdate(m.fecha)}</td><td className={T.td}>{nombre(db, m.clienteId)}</td><td className={T.td}><Badge tone={m.tipo === 'canje' ? 'gold' : 'crema'}>{m.tipo}</Badge></td><td className={T.td}>{m.descripcion}</td><td className={T.td + (m.puntos < 0 ? ' text-red-600' : ' text-green-700')}>{m.puntos > 0 ? '+' : ''}{m.puntos}</td><td className={T.td}>{m.saldo}</td></tr>) : <Empty cols={6} />}
        </Table>
      </Card>
    </>
  );
}
