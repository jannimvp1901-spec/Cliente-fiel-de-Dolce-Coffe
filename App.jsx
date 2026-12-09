import { useState } from 'react';
import { LayoutDashboard, Users, Coffee, ShoppingCart, Star, Gift, History, BarChart3, Settings, Menu, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useDB } from './store';
import Dashboard from './pages/Dashboard';
import Clientes from './pages/Clientes';
import Productos from './pages/Productos';
import Compras from './pages/Compras';
import Puntos from './pages/Puntos';
import Recompensas from './pages/Recompensas';
import Historial from './pages/Historial';
import Reportes from './pages/Reportes';
import Config from './pages/Config';

const NAV = [
  ['Dashboard', LayoutDashboard, Dashboard], ['Clientes', Users, Clientes], ['Productos', Coffee, Productos],
  ['Compras y ventas', ShoppingCart, Compras], ['Puntos y fidelización', Star, Puntos], ['Recompensas', Gift, Recompensas],
  ['Historial de movimientos', History, Historial], ['Reportes', BarChart3, Reportes], ['Configuración', Settings, Config],
];

export default function App() {
  const { db } = useDB();
  const [i, setI] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const Page = NAV[i][2];
  return (
    <div className="min-h-screen flex">
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed lg:sticky top-0 h-screen z-40 bg-marron text-crema flex flex-col transition-all duration-200 ${collapsed ? 'lg:w-16' : 'lg:w-64'} w-64 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 flex items-center gap-2 border-b border-white/10">
          <span className="text-2xl">☕</span>
          {!collapsed && <div><div className="font-bold tracking-wide text-dorado">CLIENTE FIEL</div><div className="text-[10px] leading-tight opacity-80">Cada compra suma, cada visita tiene recompensa</div></div>}
        </div>
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {NAV.map(([n, Icon], k) => (
            <button key={n} title={n} onClick={() => { setI(k); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${i === k ? 'bg-dorado text-marron font-semibold' : 'hover:bg-white/10'}`}>
              <Icon size={19} className="shrink-0" />{!collapsed && <span>{n}</span>}
            </button>
          ))}
        </nav>
        <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:flex m-2 p-2 rounded-xl hover:bg-white/10 items-center gap-2 text-sm">
          {collapsed ? <ChevronsRight size={18} /> : <><ChevronsLeft size={18} />Contraer</>}
        </button>
      </aside>
      <main className="flex-1 min-w-0">
        <header className="lg:hidden flex items-center gap-3 p-3 bg-white border-b border-crema">
          <button onClick={() => setOpen(true)} aria-label="Menú"><Menu /></button><b>{NAV[i][0]}</b>
        </header>
        {db.demo && <div className="bg-dorado/30 text-sm px-4 py-2">Estás viendo <b>datos de demostración</b>. Puedes vaciarlos o restablecerlos en Configuración.</div>}
        <div className="p-4 md:p-6 max-w-7xl mx-auto"><Page /></div>
      </main>
    </div>
  );
}
