import { useState } from 'react';
import { useDB } from '../store';
import { Card, Btn, Field, inp, Title, Table, Empty, T } from '../ui';
import { money, ajustar } from '../logic';

export default function Puntos() {
  const { db, run } = useDB();
  const por = db.config.solesPorPunto;
  const [f, setF] = useState({ clienteId: '', puntos: '', motivo: '' });
  const rows = [...db.clientes].sort((a, b) => b.puntos - a.puntos);
  const ganados = (id) => db.movimientos.filter((m) => m.clienteId === id && m.puntos > 0).reduce((s, m) => s + m.puntos, 0);
  const usados = (id) => db.canjes.filter((m) => m.clienteId === id).reduce((s, m) => s + m.puntos, 0);
  return (
    <>
      <Title>Puntos y fidelización</Title>
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2"><b>Política vigente</b>
          <p className="text-sm mt-2">Por cada <b>{money(por)}</b> de compra acumulada, el cliente obtiene <b>1 punto</b>. Puntos = parte entera de (importe acumulado ÷ {por}).</p>
          <p className="text-sm mt-2">El importe sobrante se conserva como <b>saldo de consumo</b> y se suma a la siguiente compra. Ej.: S/ 15 + S/ 5 = 2 puntos en total.</p>
          <p className="text-xs text-cafe mt-2">Los cambios de política (Configuración) solo afectan operaciones futuras.</p>
        </Card>
        <Card><b>Ajuste administrativo</b>
          <Field label="Cliente"><select className={inp} value={f.clienteId} onChange={(e) => setF({ ...f, clienteId: e.target.value })}><option value="">— Seleccione —</option>{db.clientes.map((c) => <option key={c.id} value={c.id}>{c.codigo} · {c.nombres} {c.apellidos}</option>)}</select></Field>
          <Field label="Puntos (+ o −)"><input className={inp} type="number" step="1" value={f.puntos} onChange={(e) => setF({ ...f, puntos: e.target.value })} /></Field>
          <Field label="Motivo *"><input className={inp} value={f.motivo} onChange={(e) => setF({ ...f, motivo: e.target.value })} /></Field>
          <Btn className="w-full" onClick={() => run((d) => ajustar(d, f), 'Ajuste registrado en el historial') && setF({ clienteId: '', puntos: '', motivo: '' })}>Registrar ajuste</Btn>
        </Card>
      </div>
      <Card><b>Estado de puntos por cliente</b>
        <Table head={['Cliente', 'Ganados', 'Usados', 'Disponibles', 'Saldo de consumo', 'Falta para el próximo punto']}>
          {rows.length ? rows.map((c) => <tr key={c.id}><td className={T.td}>{c.nombres} {c.apellidos}</td><td className={T.td}>{ganados(c.id)}</td><td className={T.td}>{usados(c.id)}</td><td className={T.td + ' font-bold'}>{c.puntos}</td><td className={T.td}>{money(c.saldoConsumo)}</td><td className={T.td}>{money(por - (c.saldoConsumo || 0))}</td></tr>) : <Empty cols={6} />}
        </Table>
      </Card>
    </>
  );
}
