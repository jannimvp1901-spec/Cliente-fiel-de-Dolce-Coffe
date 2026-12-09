import { useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { useDB } from '../store';
import { Card, Btn, Field, inp, Modal, Badge, Title, Table, Empty, T } from '../ui';
import { money, guardarProducto, alternarProducto } from '../logic';

const blank = { nombre: '', categoria: 'Bebidas', descripcion: '', precio: '', disponible: true };
const CATS = ['Bebidas', 'Postres', 'Complementos'];

export default function Productos() {
  const { db, run } = useDB();
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [form, setForm] = useState(null);
  const list = db.productos.filter((p) => (!cat || p.categoria === cat) && p.nombre.toLowerCase().includes(q.toLowerCase()));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <>
      <Title right={<Btn onClick={() => setForm(blank)}><Plus size={16} className="inline mr-1" />Nuevo producto</Btn>}>Productos</Title>
      <Card>
        <div className="grid sm:grid-cols-2 gap-2 mb-3">
          <input className={inp} placeholder="Buscar por nombre" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className={inp} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Todas las categorías</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <Table head={['Código', 'Producto', 'Categoría', 'Precio', 'Estado', '']}>
          {list.length ? list.map((p) => (
            <tr key={p.id}><td className={T.td}>{p.codigo}</td><td className={T.td}><b>{p.nombre}</b><div className="text-xs text-cafe">{p.descripcion}</div></td><td className={T.td}>{p.categoria}</td><td className={T.td}>{money(p.precio)}</td>
              <td className={T.td}><button onClick={() => run((d) => alternarProducto(d, p.id), 'Estado actualizado')}><Badge tone={p.disponible ? 'ok' : 'off'}>{p.disponible ? 'disponible' : 'no disponible'}</Badge></button></td>
              <td className={T.td}><button title="Editar" onClick={() => setForm(p)}><Pencil size={17} /></button></td></tr>
          )) : <Empty cols={6} />}
        </Table>
      </Card>
      {form && (
        <Modal title={form.id ? 'Editar producto' : 'Nuevo producto'} onClose={() => setForm(null)}>
          <Field label="Nombre *"><input className={inp} value={form.nombre} onChange={set('nombre')} /></Field>
          <Field label="Categoría"><select className={inp} value={form.categoria} onChange={set('categoria')}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Descripción"><input className={inp} value={form.descripcion} onChange={set('descripcion')} /></Field>
          <Field label="Precio de venta (S/) *"><input className={inp} type="number" min="0" step="0.1" value={form.precio} onChange={set('precio')} /></Field>
          <label className="flex items-center gap-2 text-sm mb-4"><input type="checkbox" checked={form.disponible} onChange={(e) => setForm({ ...form, disponible: e.target.checked })} />Disponible</label>
          <div className="flex justify-end gap-2"><Btn v="ghost" onClick={() => setForm(null)}>Cancelar</Btn><Btn onClick={() => run((d) => guardarProducto(d, form), 'Producto guardado') && setForm(null)}>Guardar</Btn></div>
        </Modal>
      )}
    </>
  );
}
