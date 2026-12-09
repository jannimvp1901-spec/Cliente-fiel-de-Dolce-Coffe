import { useState } from 'react';
import { Users, Repeat, ShoppingBag, Wallet, Star, Gift } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { useDB } from '../store';
import { Card, Stat, Btn, Title, Table, Empty, T } from '../ui';
import { money, fdate, serie, comprasDe, nombre } from '../logic';

export default function Dashboard() {
  const { db } = useDB();
  const [mode, setMode] = useState('dia');
  const ventas = db.compras.reduce((s, c) => s + c.total, 0);
  const ganados = db.movimientos.filter((m) => m.puntos > 0).reduce((s, m) => s + m.puntos, 0);
  const usados = db.canjes.reduce((s, c) => s + c.puntos, 0);
  const frec = db.clientes.filter((c) => comprasDe(db, c.id).length >= 3).length;
  const top = [...db.clientes].sort((a, b) => b.puntos - a.puntos).slice(0, 5);
  const recientes = [...db.clientes].sort((a, b) => b.fechaRegistro.localeCompare(a.fechaRegistro)).slice(0, 5);
  const ult = [...db.compras].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 6);
  const pop = Object.entries(db.canjes.reduce((m, c) => ((m[c.recompensa] = (m[c.recompensa] || 0) + 1), m), {})).map(([name, canjes]) => ({ name, canjes }));
  return (
    <>
      <Title>Dashboard</Title>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
        <Stat icon={Users} label="Clientes registrados" value={db.clientes.length} />
        <Stat icon={Repeat} label="Clientes frecuentes (3+ compras)" value={frec} />
        <Stat icon={ShoppingBag} label="Compras registradas" value={db.compras.length} />
        <Stat icon={Wallet} label="Ventas acumuladas" value={money(ventas)} />
        <Stat icon={Star} label="Puntos entregados" value={ganados} />
        <Stat icon={Gift} label="Recompensas canjeadas" value={db.canjes.length} />
      </div>
      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-2"><b>Evolución de ventas</b>
            <div className="flex gap-1">{[['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']].map(([k, l]) => <Btn key={k} v={mode === k ? 'gold' : 'ghost'} onClick={() => setMode(k)}>{l}</Btn>)}</div></div>
          <div className="h-64"><ResponsiveContainer><LineChart data={serie(db.compras, mode)}><CartesianGrid strokeDasharray="3 3" stroke="#F5EBDD" /><XAxis dataKey="k" fontSize={11} /><YAxis fontSize={11} /><Tooltip formatter={(v) => money(v)} /><Line type="monotone" dataKey="ventas" stroke="#795548" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div>
        </Card>
        <Card><b>Actividad del programa</b>
          <div className="h-64"><ResponsiveContainer><BarChart data={[{ n: 'Acumulados', p: ganados }, { n: 'Utilizados', p: usados }]}><CartesianGrid strokeDasharray="3 3" stroke="#F5EBDD" /><XAxis dataKey="n" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey="p" fill="#D6A85F" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Card><b>Clientes destacados (más puntos)</b><Table head={['Cliente', 'Puntos']}>{top.length ? top.map((c) => <tr key={c.id}><td className={T.td}>{c.nombres} {c.apellidos}</td><td className={T.td}>{c.puntos}</td></tr>) : <Empty cols={2} />}</Table></Card>
        <Card><b>Clientes recientes</b><Table head={['Cliente', 'Registro']}>{recientes.length ? recientes.map((c) => <tr key={c.id}><td className={T.td}>{c.nombres} {c.apellidos}</td><td className={T.td}>{fdate(c.fechaRegistro)}</td></tr>) : <Empty cols={2} />}</Table></Card>
        <Card><b>Últimas compras</b><Table head={['Código', 'Cliente', 'Total']}>{ult.length ? ult.map((c) => <tr key={c.id}><td className={T.td}>{c.codigo}</td><td className={T.td}>{nombre(db, c.clienteId)}</td><td className={T.td}>{money(c.total)}</td></tr>) : <Empty cols={3} />}</Table></Card>
        <Card><b>Recompensas populares</b>
          {pop.length ? <div className="h-48"><ResponsiveContainer><BarChart data={pop} layout="vertical"><XAxis type="number" allowDecimals={false} fontSize={11} /><YAxis type="category" dataKey="name" width={120} fontSize={11} /><Tooltip /><Bar dataKey="canjes" fill="#795548" radius={[0, 8, 8, 0]} /></BarChart></ResponsiveContainer></div> : <p className="text-sm text-cafe p-4">Aún no hay canjes.</p>}
        </Card>
      </div>
    </>
  );
}
