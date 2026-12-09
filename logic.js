// Lógica de negocio pura: recibe la "base de datos" (objeto) y devuelve una copia actualizada o lanza Error.
export const KEY = 'cliente-fiel-db-v1';
export const money = (n) => 'S/ ' + (+n || 0).toFixed(2);
export const fdate = (d) => new Date(d).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const r2 = (n) => Math.round(n * 100) / 100;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const code = (arr, p, l) => p + String(arr.reduce((m, x) => Math.max(m, parseInt(x.codigo.slice(p.length)) || 0), 0) + 1).padStart(l, '0');
const clone = (d) => structuredClone(d);

export const REWARDS = [
  { id: 'R1', nombre: 'Café gratis', descripcion: 'Un café gratuito a elección.', costo: 10, activa: true, img: '☕' },
  { id: 'R2', nombre: 'Descuento de S/ 10', descripcion: 'Descuento de S/ 10 en una compra.', costo: 20, activa: true, img: '🏷️' },
  { id: 'R3', nombre: 'Producto especial', descripcion: 'Un producto especial de la cafetería.', costo: 30, activa: true, img: '🎁' },
];
export const emptyDb = () => ({ clientes: [], productos: [], compras: [], detalles: [], recompensas: structuredClone(REWARDS), canjes: [], movimientos: [], config: { solesPorPunto: 10 }, demo: false });

export const comprasDe = (db, id) => db.compras.filter((c) => c.clienteId === id);
export const clasif = (n) => (n === 0 ? 'Sin compras' : n === 1 ? 'Nuevo' : n === 2 ? 'Ocasional' : n <= 5 ? 'Frecuente' : 'Muy frecuente');
export const nombre = (db, id) => { const c = db.clientes.find((x) => x.id === id); return c ? `${c.nombres} ${c.apellidos}` : '—'; };

export function serie(compras, mode) {
  const m = {};
  compras.forEach((c) => {
    const d = new Date(c.fecha);
    let k;
    if (mode === 'mes') k = ymd(d).slice(0, 7);
    else if (mode === 'semana') { const w = new Date(d); w.setDate(d.getDate() - ((d.getDay() + 6) % 7)); k = ymd(w); }
    else k = ymd(d);
    m[k] = r2((m[k] || 0) + c.total);
  });
  return Object.keys(m).sort().map((k) => ({ k, ventas: m[k] }));
}

export function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
export function csv(name, rows) {
  if (!rows.length) return;
  const h = Object.keys(rows[0]);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  download(name, '\ufeff' + [h.join(','), ...rows.map((r) => h.map((k) => esc(r[k])).join(','))].join('\n'), 'text/csv');
}

function mov(db, c, tipo, descripcion, puntos, fecha) {
  db.movimientos.push({ id: uid(), codigo: code(db.movimientos, 'MV', 4), clienteId: c.id, fecha, tipo, descripcion, puntos, saldo: c.puntos });
}

export function guardarCliente(d, f) {
  const db = clone(d);
  const n = f.nombres.trim(), a = f.apellidos.trim(), cel = f.celular.trim(), em = (f.email || '').trim();
  if (!n || !a) throw new Error('Nombres y apellidos son obligatorios.');
  if (!/^9\d{8}$/.test(cel)) throw new Error('Celular inválido: debe tener 9 dígitos y empezar con 9.');
  if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) throw new Error('Correo electrónico inválido.');
  if (db.clientes.some((c) => c.celular === cel && c.id !== f.id)) throw new Error('Ya existe un cliente con ese número de celular.');
  if (f.id) Object.assign(db.clientes.find((x) => x.id === f.id), { nombres: n, apellidos: a, celular: cel, email: em, estado: f.estado });
  else db.clientes.push({ id: uid(), codigo: code(db.clientes, 'CL', 3), nombres: n, apellidos: a, celular: cel, email: em, estado: f.estado || 'activo', fechaRegistro: new Date().toISOString(), puntos: 0, saldoConsumo: 0 });
  return db;
}
export function eliminarCliente(d, id) {
  if (d.movimientos.some((m) => m.clienteId === id) || d.compras.some((c) => c.clienteId === id))
    throw new Error('El cliente tiene historial. Márquelo como inactivo en lugar de eliminarlo.');
  const db = clone(d); db.clientes = db.clientes.filter((c) => c.id !== id); return db;
}
export function guardarProducto(d, f) {
  const db = clone(d);
  const n = f.nombre.trim(), precio = Number(f.precio);
  if (!n) throw new Error('El nombre del producto es obligatorio.');
  if (!(precio > 0)) throw new Error('El precio debe ser mayor que cero.');
  if (db.productos.some((p) => p.nombre.toLowerCase() === n.toLowerCase() && p.id !== f.id)) throw new Error('Ya existe un producto con ese nombre.');
  const data = { nombre: n, categoria: f.categoria, descripcion: f.descripcion || '', precio: r2(precio), disponible: !!f.disponible };
  if (f.id) Object.assign(db.productos.find((p) => p.id === f.id), data);
  else db.productos.push({ id: uid(), codigo: code(db.productos, 'PR', 3), ...data });
  return db;
}
export function alternarProducto(d, id) {
  const db = clone(d); const p = db.productos.find((x) => x.id === id); p.disponible = !p.disponible; return db;
}

export function registrarCompra(d, { clienteId, items, fecha = new Date().toISOString() }) {
  const db = clone(d);
  const c = db.clientes.find((x) => x.id === clienteId);
  if (!c) throw new Error('Seleccione un cliente.');
  if (c.estado !== 'activo') throw new Error('El cliente está inactivo.');
  if (!items.length) throw new Error('Agregue al menos un producto.');
  const det = items.map((i) => {
    const p = db.productos.find((x) => x.id === i.productoId); const q = Number(i.cantidad);
    if (!p || !p.disponible) throw new Error('Hay un producto no disponible en la compra.');
    if (!Number.isInteger(q) || q < 1) throw new Error(`Cantidad inválida para ${p.nombre}.`);
    return { productoId: p.id, nombre: p.nombre, cantidad: q, precio: p.precio, subtotal: r2(p.precio * q) };
  });
  const total = r2(det.reduce((s, x) => s + x.subtotal, 0));
  const por = db.config.solesPorPunto;
  const acum = r2((c.saldoConsumo || 0) + total);       // saldo acumulable + nueva compra
  const pts = Math.floor(acum / por + 1e-9);             // bloques completos
  c.saldoConsumo = r2(acum - pts * por);                 // residuo se conserva
  c.puntos += pts;
  const cod = code(db.compras, 'CO', 4);
  const compra = { id: uid(), codigo: cod, clienteId: c.id, fecha, total, puntos: pts, soles: por };
  db.compras.push(compra);
  det.forEach((x) => db.detalles.push({ ...x, compraId: compra.id }));
  mov(db, c, 'compra', `Compra ${cod} · ${money(total)}`, pts, fecha);
  return db;
}

export function canjear(d, { clienteId, recompensaId, fecha = new Date().toISOString() }) {
  const db = clone(d);
  const c = db.clientes.find((x) => x.id === clienteId), r = db.recompensas.find((x) => x.id === recompensaId);
  if (!c || !r) throw new Error('Seleccione cliente y recompensa.');
  if (!r.activa) throw new Error('La recompensa está desactivada.');
  if (c.puntos < r.costo) throw new Error(`Puntos insuficientes: faltan ${r.costo - c.puntos}.`);
  c.puntos -= r.costo;
  const cod = code(db.canjes, 'CJ', 4);
  db.canjes.push({ id: uid(), codigo: cod, clienteId: c.id, clienteCodigo: c.codigo, cliente: `${c.nombres} ${c.apellidos}`, recompensaId: r.id, recompensa: r.nombre, puntos: r.costo, fecha, estado: 'Entregado' });
  mov(db, c, 'canje', `Canje ${cod}: ${r.nombre}`, -r.costo, fecha);
  return db;
}

export function ajustar(d, { clienteId, puntos, motivo }) {
  const db = clone(d); const c = db.clientes.find((x) => x.id === clienteId); const p = parseInt(puntos);
  if (!c) throw new Error('Seleccione un cliente.');
  if (!p) throw new Error('Ingrese una cantidad de puntos distinta de cero.');
  if (!motivo.trim()) throw new Error('El motivo del ajuste es obligatorio.');
  if (c.puntos + p < 0) throw new Error('El ajuste dejaría puntos negativos.');
  c.puntos += p; mov(db, c, 'ajuste', `Ajuste: ${motivo.trim()}`, p, new Date().toISOString());
  return db;
}

export function guardarConfig(d, { solesPorPunto, recompensas }) {
  const db = clone(d); const s = Number(solesPorPunto);
  if (!(s > 0)) throw new Error('El importe por punto debe ser mayor que cero.');
  recompensas.forEach((r) => { if (!r.nombre.trim() || !Number.isInteger(+r.costo) || +r.costo < 1) throw new Error('Cada recompensa necesita nombre y un costo entero positivo.'); });
  db.config.solesPorPunto = s;
  db.recompensas = recompensas.map((r) => ({ ...r, costo: +r.costo }));
  return db;
}

export function validarBackup(o) {
  const keys = ['clientes', 'productos', 'compras', 'detalles', 'recompensas', 'canjes', 'movimientos', 'config'];
  if (!o || typeof o !== 'object' || keys.some((k) => !(k in o))) throw new Error('El archivo no es una copia de seguridad válida de CLIENTE FIEL.');
  return o;
}

// Datos de demostración: se generan ejecutando las mismas operaciones reales, por lo que puntos, compras y canjes son coherentes.
export function seedDb() {
  let db = emptyDb(); db.demo = true;
  const P = [['Café americano', 'Bebidas', 6], ['Cappuccino', 'Bebidas', 9], ['Latte', 'Bebidas', 9], ['Mocaccino', 'Bebidas', 11], ['Chocolate caliente', 'Bebidas', 10], ['Frappé', 'Bebidas', 13], ['Cheesecake', 'Postres', 12], ['Brownie', 'Postres', 8], ['Torta de chocolate', 'Postres', 11], ['Pie de limón', 'Postres', 10], ['Alfajor', 'Postres', 4], ['Sándwich', 'Complementos', 12], ['Croissant', 'Complementos', 7], ['Galletas', 'Complementos', 5], ['Empanadas', 'Complementos', 6]];
  P.forEach(([nombre, categoria, precio]) => (db = guardarProducto(db, { nombre, categoria, precio, descripcion: `${nombre} preparado al momento`, disponible: true })));
  const C = [['María', 'Rojas Vega', '987654321'], ['Luis', 'Quispe Ramos', '976543210'], ['Ana', 'Cárdenas Soto', '965432109'], ['Carlos', 'Mendoza Paredes', '954321098'], ['Lucía', 'Huamán Torres', '943210987'], ['Jorge', 'Salazar Rivera', '932109876'], ['Rosa', 'Espinoza León', '921098765'], ['Diego', 'Vargas Flores', '910987654'], ['Elena', 'Cruz Zevallos', '999888777'], ['Pedro', 'Alvarado Ríos', '988777666']];
  C.forEach(([nombres, apellidos, celular]) => (db = guardarCliente(db, { nombres, apellidos, celular, email: '', estado: 'activo' })));
  db.clientes.forEach((c, i) => { c.fechaRegistro = new Date(Date.now() - (45 - i * 3) * 864e5).toISOString(); });
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const offs = Array.from({ length: 30 }, () => 1 + Math.floor(rnd() * 28)).sort((a, b) => b - a);
  offs.forEach((o) => {
    const cl = db.clientes[Math.floor(rnd() ** 1.6 * db.clientes.length)];
    const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => ({ productoId: db.productos[Math.floor(rnd() * db.productos.length)].id, cantidad: 1 + Math.floor(rnd() * 3) }));
    const f = new Date(Date.now() - o * 864e5); f.setHours(9 + Math.floor(rnd() * 10), Math.floor(rnd() * 60));
    db = registrarCompra(db, { clienteId: cl.id, items: [...new Map(items.map((i) => [i.productoId, i])).values()], fecha: f.toISOString() });
  });
  db.clientes.filter((c) => c.puntos >= 10).slice(0, 3).forEach((c, i) => {
    db = canjear(db, { clienteId: c.id, recompensaId: 'R1', fecha: new Date(Date.now() - (i + 1) * 36e5).toISOString() });
  });
  return db;
}
