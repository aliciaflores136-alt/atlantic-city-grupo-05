const formulario = document.querySelector('#campana');
const segmento = document.querySelector('#segmento');
const estado = document.querySelector('#estado');

async function cargarCampana(guardar) {
  const boton = formulario.querySelector('button');
  boton.disabled = true;
  try {
    const peticion = guardar ? {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ IdSegmento: segmento.value })
    } : {};
    const respuesta = await fetch('/api/marketing/campana', peticion);
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      estado.textContent = datos.mensaje;
      return;
    }
    document.querySelector('#nombre').textContent = datos.nombre;
    segmento.textContent='';
    for (const s of datos.segmentos) segmento.add(new Option(s.Segmento, s.IdSegmento));
    segmento.value = datos.IdSegmento;
    formulario.hidden = false;
    const nueva = sel('#nueva');
    if (nueva.hidden) {
      opciones(nueva.elements.segmento, datos.segmentos, 'IdSegmento', s => s.Segmento);
      nueva.hidden = false;
    }
    estado.textContent = guardar ? 'Condición guardada.' : '';
  } catch {
    estado.textContent = 'No se pudo consultar la campaña. Revisa la conexión.';
  } finally {
    boton.disabled = false;
  }
}
formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  cargarCampana(true);
});
cargarCampana(false);


const nueva = sel('#nueva');
nueva.addEventListener('submit', async evento => {
  evento.preventDefault();
  const boton = nueva.querySelector('[type=submit]');
  boton.disabled = true;
  try {
    const resultado = await api('marketing/campanas', 'POST', datosFormulario(nueva));
    sel('#resultado').textContent = resultado.mensaje;
    nueva.reset();
  } catch (error) {
    sel('#resultado').textContent = error.message;
  } finally {
    boton.disabled = false;
  }
});

sel('#referencia').addEventListener('change', evento => {
  if (evento.target.value) nueva.elements.nombre.value = evento.target.value + ' (piloto)';
});
nueva.addEventListener('input', () => { sel('#destinatarios').textContent = ''; });
nueva.addEventListener('reset', () => { sel('#destinatarios').textContent = ''; });
let consulta = 0;
sel('#preview').addEventListener('click', async () => {
  const version = ++consulta;
  const parametros = new URLSearchParams(datosFormulario(nueva));
  try {
    const {clientes} = await api('marketing/destinatarios?' + parametros);
    if (version === consulta && parametros.toString() === new URLSearchParams(datosFormulario(nueva)).toString()) {
      sel('#destinatarios').textContent = clientes.length
        ? clientes.map(c => c.IdCliente + ' · ' + nombre(c)).join(', ')
        : 'Ningún cliente cumple las condiciones.';
    }
  } catch (error) {
    if (version === consulta) sel('#destinatarios').textContent = error.message;
  }
});
