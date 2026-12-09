import { useState, useRef } from 'react';
import { useDB } from '../store';
import { Card, Btn, Field, inp, Title, Confirm } from '../ui';
import { guardarConfig, seedDb, emptyDb, validarBackup, download, KEY } from '../logic';

export default function Config() {
  const { db, run, notify } = useDB();
  const [soles, setSoles] = useState(db.config.solesPorPunto);
  const [rw, setRw] = useState(db.recompensas);
  const [ask, setAsk] = useState(null);
  const [pending, setPending] = useState(null);
  const file = useRef();
  const edit = (i, k, v) => setRw(rw.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const onFile = (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    f.text().then((t) => { try { setPending(validarBackup(JSON.parse(t))); setAsk('restaurar'); } catch (x) { notify(x.message || 'Archivo JSON inválido.', false); } });
  };
  const ACTS = {
    demo: ['Cargar / restablecer datos de demostración', 'Se REEMPLAZARÁN todos los datos actuales por datos de demostración. ¿Continuar?', () => run(() => seedDb(), 'Datos de demostración cargados')],
    vaciar: ['Vaciar todos los datos', 'Se eliminarán clientes, compras, canjes e historial. Esta acción no se puede deshacer.', () => run(() => emptyDb(), 'Datos eliminados')],
    restaurar: ['Restaurar copia de seguridad', 'Se reemplazarán TODOS los datos actuales por los de la copia. ¿Continuar?', () => run(() => ({ ...emptyDb(), ...pending, demo: false }), 'Copia restaurada')],
  };
  return (
    <>
      <Title>Configuración</Title>
      <Card className="mb-4"><b>Parámetros de fidelización</b>
        <p className="text-xs text-cafe mb-3">Los cambios solo afectan operaciones futuras; compras y canjes históricos no se modifican.</p>
        <Field label="Importe necesario para generar 1 punto (S/)"><input className={inp + ' max-w-xs'} type="number" min="1" step="0.5" value={soles} onChange={(e) => setSoles(e.target.value)} /></Field>
        <div className="grid md:grid-cols-3 gap-3">
          {rw.map((r, i) => (
            <div key={r.id} className="p-3 rounded-xl bg-beige border border-crema">
              <Field label="Nombre"><input className={inp} value={r.nombre} onChange={(e) => edit(i, 'nombre', e.target.value)} /></Field>
              <Field label="Descripción"><input className={inp} value={r.descripcion} onChange={(e) => edit(i, 'descripcion', e.target.value)} /></Field>
              <Field label="Puntos necesarios"><input className={inp} type="number" min="1" step="1" value={r.costo} onChange={(e) => edit(i, 'costo', e.target.value)} /></Field>
              <label className="text-sm flex gap-2"><input type="checkbox" checked={r.activa} onChange={(e) => edit(i, 'activa', e.target.checked)} />Activa</label>
            </div>
          ))}
        </div>
        <Btn className="mt-3" onClick={() => run((d) => guardarConfig(d, { solesPorPunto: soles, recompensas: rw }), 'Configuración guardada')}>Guardar configuración</Btn>
      </Card>
      <Card className="mb-4"><b>Copia de seguridad y datos</b>
        <div className="flex flex-wrap gap-2 mt-3">
          <Btn v="ghost" onClick={() => download(`cliente-fiel-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(db, null, 2), 'application/json')}>Exportar copia (JSON)</Btn>
          <Btn v="ghost" onClick={() => file.current.click()}>Restaurar copia…</Btn><input ref={file} type="file" accept="application/json" hidden onChange={onFile} />
          <Btn v="gold" onClick={() => setAsk('demo')}>Cargar datos de demostración</Btn>
          <Btn v="gold" onClick={() => setAsk('demo')}>Restablecer datos de demostración</Btn>
          <Btn v="danger" onClick={() => setAsk('vaciar')}>Vaciar todos los datos</Btn>
        </div>
      </Card>
      <Card><b>Limitaciones técnicas</b>
        <ul className="text-sm list-disc ml-5 mt-2 space-y-1 text-cafe">
          <li>Los datos se guardan en el <b>localStorage de este navegador</b>: no es una base de datos centralizada y no se sincroniza entre dispositivos ni usuarios. Borrar los datos del sitio los elimina: exporte copias con frecuencia.</li>
          <li>No hay inicio de sesión. Una contraseña guardada solo en el navegador no daría seguridad real frente a quien use el dispositivo.</li>
          <li>No se conecta a servidores, pagos, WhatsApp ni servicios externos.</li>
        </ul>
      </Card>
      {ask && <Confirm danger title={ACTS[ask][0]} text={ACTS[ask][1]} onCancel={() => setAsk(null)} onOk={ACTS[ask][2]} />}
    </>
  );
}
