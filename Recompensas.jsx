import { useState } from 'react';
import { useDB } from '../store';
import { Card, Btn, inp, Confirm, Title, Progress, Table, Empty, T, Badge } from '../ui';
import { canjear, fdate } from '../logic';

export default function Recompensas() {
  const { db, run } = useDB();
  const [cid, setCid] = useState(''), [q, setQ] = useState(''), [sel, setSel] = useState(null);
  const c = db.clientes.find((x) => x.id === cid);
  const pts = c ? c.puntos : 0;
  const cli = db.clientes.filter((x) => `${x.nombres} ${x.apellidos} ${x.codigo} ${x.celular}`.toLowerCase().includes(q.toLowerCase()));
  const canjes = [...db.canjes].filter((x) => !cid || x.clienteId === cid).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 15);
  return (
    <>
      <Title>Recompensas y canjes</Title>
      <Card className="mb-4">
        <div className="grid sm:grid-cols-2 gap-2">
          <input className={inp} placeholder="Buscar cliente (nombre, código, celular)" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={inp} value={cid} onChange={(e) => setCid(e.target.value)}><option value="">— Seleccione cliente —</option>{cli.map((x) => <option key={x.id} value={x.id}>{x.codigo} · {x.nombres} {x.apellidos}</option>)}</select>
        </div>
        {c && <p className="mt-2 text-sm">Puntos disponibles de <b>{c.nombres}</b>: <b className="text-lg">{c.puntos}</b></p>}
      </Card>
      <div className="grid md:grid-cols-3 gap-4 mb-4">
        {db.recompensas.map((r) => {
          const falta = Math.max(0, r.costo - pts);
          return (
            <Card key={r.id} className={r.activa ? '' : 'opacity-60'}>
              <div className="text-5xl text-center py-3 bg-crema rounded-xl mb-3">{r.img}</div>
              <div className="font-bold">{r.nombre}</div><p className="text-sm text-cafe mb-2">{r.descripcion}</p>
              <p className="text-sm mb-1">Costo: <b>{r.costo} puntos</b></p><Progress pct={(pts / r.costo) * 100} />
              <p className="text-xs my-2">{!r.activa ? <Badge tone="off">No disponible</Badge> : !c ? 'Seleccione un cliente' : falta === 0 ? <Badge tone="ok">Disponible</Badge> : `Faltan ${falta} puntos`}</p>
              <Btn v="gold" className="w-full" disabled={!c || !r.activa || falta > 0} onClick={() => setSel(r)}>Canjear</Btn>
            </Card>
          );
        })}
      </div>
      <Card><b>Canjes registrados {c ? `de ${c.nombres}` : '(recientes)'}</b>
        <Table head={['Código', 'Fecha', 'Cliente', 'Recompensa', 'Puntos', 'Estado']}>
          {canjes.length ? canjes.map((x) => <tr key={x.id}><td className={T.td}>{x.codigo}</td><td className={T.td}>{fdate(x.fecha)}</td><td className={T.td}>{x.clienteCodigo} · {x.cliente}</td><td className={T.td}>{x.recompensa}</td><td className={T.td}>-{x.puntos}</td><td className={T.td}>{x.estado}</td></tr>) : <Empty cols={6} />}
        </Table>
      </Card>
      {sel && <Confirm title="Confirmar canje" text={`¿Canjear "${sel.nombre}" por ${sel.costo} puntos para ${c.nombres} ${c.apellidos}? Quedarán ${c.puntos - sel.costo} puntos.`} onCancel={() => setSel(null)} onOk={() => run((d) => canjear(d, { clienteId: cid, recompensaId: sel.id }), 'Canje registrado')} />}
    </>
  );
}
