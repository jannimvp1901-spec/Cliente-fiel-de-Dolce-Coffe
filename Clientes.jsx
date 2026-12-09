import { useState } from 'react';
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react';
import { useDB } from '../store';
import { Card, Btn, Field, inp, Modal, Confirm, Badge, Title, Table, Empty, T, Progress } from '../ui';
import { money, fdate, guardarCliente, eliminarCliente, comprasDe, clasif } from '../logic';

const blank = { nombres: '', apellidos: '', celular: '', email: '', estado: 'activo' };

export default function Clientes() {
  const { db, run } = useDB();
  const [q, setQ] = useState(''), [est, setEst] = useState(''), [ord, setOrd] = useState('desc');
  const [form, setForm] = useState(null), [ficha, setFicha] = useState(null), [del, setDel] = useState(null);
  const list = db.clientes
    .filter((c) => (!est || c.estado === est) && `${c.nombres} ${c.apellidos} ${c.codigo} ${c.celular}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (ord === 'desc' ? b.fechaRegistro.localeCompare(a.fechaRegistro) : a.fechaRegistro.localeCompare(b.fechaRegistro)));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const c = db.clientes.find((x) => x.id === ficha);
  const cc = c ? comprasDe(db, c.id) : [];
  return (
    <>
      <Title right={<Btn onClick={() => setForm(blank)}><Plus size={16} className="inline mr-1" />Nuevo cliente</Btn>}>Clientes</Title>
      <Card>
        <div className="grid sm:grid-cols-3 gap-2 mb-3">
          <div className="relative"><Search size={16} className="absolute left-3 top-4 text-cafe" /><input className={inp + ' pl-9'} placeholder="Buscar nombre, apellido, código o celular" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select className={inp} value={est} onChange={(e) => setEst(e.target.value)}><option value="">Todos los estados</option><option value="activo">Activos</option><option value="inactivo">Inactivos</option></select>
          <select className={inp} value={ord} onChange={(e) => setOrd(e.target.value)}><option value="desc">Más recientes primero</option><option value="asc">Más antiguos primero</option></select>
        </div>
        <Table head={['Código', 'Cliente', 'Celular', 'Registro', 'Estado', 'Puntos', '']}>
          {list.length ? list.map((c) => (
            <tr key={c.id}><td className={T.td}>{c.codigo}</td><td className={T.td}>{c.nombres} {c.apellidos}</td><td className={T.td}>{c.celular}</td><td className={T.td}>{fdate(c.fechaRegistro)}</td>
              <td className={T.td}><Badge tone={c.estado === 'activo' ? 'ok' : 'off'}>{c.estado}</Badge></td><td className={T.td + ' font-bold'}>{c.puntos}</td>
              <td className={T.td + ' whitespace-nowrap'}>
                <button title="Ver ficha" className="p-1" onClick={() => setFicha(c.id)}><Eye size={17} /></button>
                <button title="Editar" className="p-1" onClick={() => setForm(c)}><Pencil size={17} /></button>
                <button title="Eliminar" className="p-1 text-red-600" onClick={() => setDel(c)}><Trash2 size={17} /></button></td></tr>
          )) : <Empty cols={7} />}
        </Table>
      </Card>
      {form && (
        <Modal title={form.id ? 'Editar cliente' : 'Nuevo cliente'} onClose={() => setForm(null)}>
          {form.codigo && <p className="text-sm mb-2">Código: <b>{form.codigo}</b></p>}
          <Field label="Nombres *"><input className={inp} value={form.nombres} onChange={set('nombres')} /></Field>
          <Field label="Apellidos *"><input className={inp} value={form.apellidos} onChange={set('apellidos')} /></Field>
          <Field label="Celular * (9 dígitos)"><input className={inp} inputMode="numeric" maxLength={9} value={form.celular} onChange={set('celular')} /></Field>
          <Field label="Correo electrónico (opcional)"><input className={inp} type="email" value={form.email} onChange={set('email')} /></Field>
          <Field label="Estado"><select className={inp} value={form.estado} onChange={set('estado')}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></Field>
          <div className="flex justify-end gap-2"><Btn v="ghost" onClick={() => setForm(null)}>Cancelar</Btn>
            <Btn onClick={() => run((d) => guardarCliente(d, form), form.id ? 'Cliente actualizado' : 'Cliente registrado') && setForm(null)}>Guardar</Btn></div>
        </Modal>
      )}
      {del && <Confirm danger title="Eliminar cliente" text={`¿Eliminar a ${del.nombres} ${del.apellidos}? Esta acción no se puede deshacer.`} label="Eliminar" onCancel={() => setDel(null)} onOk={() => run((d) => eliminarCliente(d, del.id), 'Cliente eliminado')} />}
      {c && (
        <Modal wide title={`Ficha de ${c.nombres} ${c.apellidos}`} onClose={() => setFicha(null)}>
          <div className="grid sm:grid-cols-2 gap-x-6 text-sm mb-4">
            <p>Código: <b>{c.codigo}</b></p><p>Celular: <b>{c.celular}</b></p><p>Correo: <b>{c.email || '—'}</b></p><p>Registro: <b>{fdate(c.fechaRegistro)}</b></p>
            <p>Puntos disponibles: <b>{c.puntos}</b></p><p>Total de compras: <b>{cc.length}</b> <Badge tone="gold">{clasif(cc.length)}</Badge></p>
            <p>Importe acumulado: <b>{money(cc.reduce((s, x) => s + x.total, 0))}</b></p><p>Visitas (días distintos): <b>{new Set(cc.map((x) => x.fecha.slice(0, 10))).size}</b></p>
            <p>Última compra: <b>{cc.length ? fdate([...cc].sort((a, b) => b.fecha.localeCompare(a.fecha))[0].fecha) : '—'}</b></p>
            <p>Saldo de consumo pendiente: <b>{money(c.saldoConsumo)}</b></p>
          </div>
          <b className="text-sm">Recompensas disponibles</b>
          <div className="my-2 space-y-2">{db.recompensas.filter((r) => r.activa).map((r) => <div key={r.id} className="text-sm"><div className="flex justify-between"><span>{r.img} {r.nombre}</span><span>{c.puntos >= r.costo ? <Badge tone="ok">Disponible</Badge> : `faltan ${r.costo - c.puntos}`}</span></div><Progress pct={(c.puntos / r.costo) * 100} /></div>)}</div>
          <b className="text-sm">Historial de movimientos</b>
          <Table head={['Fecha', 'Descripción', 'Puntos', 'Saldo']}>
            {db.movimientos.filter((m) => m.clienteId === c.id).sort((a, b) => b.fecha.localeCompare(a.fecha)).map((m) => <tr key={m.id}><td className={T.td}>{fdate(m.fecha)}</td><td className={T.td}>{m.descripcion}</td><td className={T.td + (m.puntos < 0 ? ' text-red-600' : '')}>{m.puntos > 0 ? '+' : ''}{m.puntos}</td><td className={T.td}>{m.saldo}</td></tr>)}
          </Table>
        </Modal>
      )}
    </>
  );
}
