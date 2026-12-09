import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useDB } from '../store';
import { Card, Btn, inp, Confirm, Title, Table, Empty, T } from '../ui';
import { money, fdate, registrarCompra, nombre } from '../logic';

export default function Compras() {
  const { db, run } = useDB();
  const [cid, setCid] = useState(''), [q, setQ] = useState(''), [cart, setCart] = useState([]), [ok, setOk] = useState(false);
  const cli = db.clientes.filter((c) => c.estado === 'activo' && `${c.nombres} ${c.apellidos} ${c.codigo} ${c.celular}`.toLowerCase().includes(q.toLowerCase()));
  const sel = db.clientes.find((c) => c.id === cid);
  const lines = cart.map((i) => { const p = db.productos.find((x) => x.id === i.productoId); return { ...i, p, sub: p ? p.precio * (Number(i.cantidad) || 0) : 0 }; });
  const total = lines.reduce((s, l) => s + l.sub, 0);
  const por = db.config.solesPorPunto;
  const pts = sel ? Math.floor(((sel.saldoConsumo || 0) + total) / por + 1e-9) : 0;
  const add = (p) => setCart((c) => (c.some((i) => i.productoId === p.id) ? c.map((i) => (i.productoId === p.id ? { ...i, cantidad: Number(i.cantidad) + 1 } : i)) : [...c, { productoId: p.id, cantidad: 1 }]));
  const confirmar = () => { if (run((d) => registrarCompra(d, { clienteId: cid, items: cart }), 'Compra registrada y puntos actualizados')) { setCart([]); } };
  const recientes = [...db.compras].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 10);
  return (
    <>
      <Title>Compras y ventas</Title>
      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card>
          <b>1. Cliente</b>
          <input className={inp} placeholder="Buscar cliente por nombre, código o celular" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={inp} value={cid} onChange={(e) => setCid(e.target.value)}><option value="">— Seleccione —</option>{cli.map((c) => <option key={c.id} value={c.id}>{c.codigo} · {c.nombres} {c.apellidos} · {c.celular}</option>)}</select>
          {sel && <p className="text-sm mt-2">Puntos actuales: <b>{sel.puntos}</b> · Saldo de consumo: <b>{money(sel.saldoConsumo)}</b></p>}
          <b className="block mt-4 mb-2">2. Productos (clic para agregar)</b>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {db.productos.filter((p) => p.disponible).map((p) => <button key={p.id} onClick={() => add(p)} className="text-left p-2 rounded-xl bg-beige border border-crema hover:border-dorado text-sm"><div className="font-medium">{p.nombre}</div><div className="text-cafe">{money(p.precio)}</div></button>)}
          </div>
        </Card>
        <Card>
          <b>3. Resumen de la operación</b>
          <Table head={['Producto', 'Cant.', 'P. unit.', 'Subtotal', '']}>
            {lines.length ? lines.map((l) => (
              <tr key={l.productoId}><td className={T.td}>{l.p?.nombre}</td>
                <td className={T.td}><input type="number" min="1" step="1" className="w-16 rounded-lg border border-crema px-2 py-1" value={l.cantidad} onChange={(e) => setCart(cart.map((i) => (i.productoId === l.productoId ? { ...i, cantidad: e.target.value } : i)))} /></td>
                <td className={T.td}>{money(l.p?.precio)}</td><td className={T.td}>{money(l.sub)}</td>
                <td className={T.td}><button onClick={() => setCart(cart.filter((i) => i.productoId !== l.productoId))}><Trash2 size={16} className="text-red-600" /></button></td></tr>
            )) : <Empty cols={5} text="Agregue productos" />}
          </Table>
          <div className="mt-3 p-3 rounded-xl bg-crema text-sm space-y-1">
            <div className="flex justify-between"><span>Importe total (automático)</span><b className="text-lg">{money(total)}</b></div>
            <div className="flex justify-between"><span>Puntos a generar (S/ {por} = 1 punto)</span><b>{pts}</b></div>
          </div>
          <Btn className="w-full mt-3" onClick={() => setOk(true)} disabled={!cid || !cart.length}>Confirmar compra</Btn>
        </Card>
      </div>
      <Card><b>Últimas compras</b>
        <Table head={['Código', 'Fecha', 'Cliente', 'Total', 'Puntos']}>
          {recientes.length ? recientes.map((c) => <tr key={c.id}><td className={T.td}>{c.codigo}</td><td className={T.td}>{fdate(c.fecha)}</td><td className={T.td}>{nombre(db, c.clienteId)}</td><td className={T.td}>{money(c.total)}</td><td className={T.td}>+{c.puntos}</td></tr>) : <Empty cols={5} />}
        </Table>
      </Card>
      {ok && <Confirm title="Confirmar compra" text={`Cliente: ${sel ? sel.nombres + ' ' + sel.apellidos : ''}. Total ${money(total)}. Se generarán ${pts} punto(s).`} onCancel={() => setOk(false)} onOk={confirmar} />}
    </>
  );
}
