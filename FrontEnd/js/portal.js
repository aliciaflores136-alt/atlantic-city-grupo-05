const el=id=>document.getElementById(id);
async function pedir(ruta,datos) {
  const opciones=datos?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(datos)}:{};
  const r=await fetch('/api/portal/'+ruta,{...opciones,cache:'no-store'});
  const d=await r.json();
  if(!r.ok){if(r.status===401) acceso(false);throw new Error(d.mensaje);}
  return d;
}
function acceso(activo){
  el('portal').hidden=!activo;el('ingreso').hidden=activo;el('salirPortal').hidden=!activo;el('volver').hidden=activo;
  if(!activo){el('llave').value='';el('pregunta').reset();el('lista-consultas').replaceChildren();el('lista-ofertas').replaceChildren();}
}
function vista(id){
  for(const seccion of ['ofertas','casos']) el(seccion).hidden=seccion!==id;
  document.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vista===id)));
}
function lista(id,filas,vacio){
  const contenedor=el(id);contenedor.replaceChildren();
  if(!filas.length) contenedor.textContent=vacio;
  for(const [titulo,...detalles] of filas){
    const tarjeta=document.createElement('article'),h=document.createElement('h3');h.textContent=titulo;tarjeta.append(h);
    for(const texto of detalles.filter(Boolean)){const p=document.createElement('p');p.textContent=texto;tarjeta.append(p);}
    contenedor.append(tarjeta);
  }
}
async function cargar(){
  const d=await pedir('inicio');
  acceso(true);el('saludo').textContent='Hola, '+d.nombre;
  lista('lista-ofertas',d.promociones.map(p=>[p.Nombre,p.Beneficio,'Vigente hasta '+p.FechaFin]),'Aún no tienes promociones vigentes asignadas.');
  lista('lista-consultas',d.consultas.map(c=>[c.Asunto,c.Descripcion,'Estado: '+c.Estado,c.Respuesta&&'Respuesta: '+c.Respuesta]),'Aún no has enviado consultas.');
}
function accion(elemento,evento,fn){
  elemento.addEventListener(evento,async e=>{
    e.preventDefault();const boton=e.submitter||elemento;boton.disabled=true;el('aviso').textContent='';
    try{await fn();}catch(error){el('aviso').textContent=error.message;}finally{boton.disabled=false;}
  });
}
accion(el('ingreso'),'submit',async()=>{await pedir('ingresar',{clave:el('llave').value});el('llave').value='';await cargar();vista('ofertas');});
accion(el('salirPortal'),'click',async()=>{await pedir('salir',{});location.replace('portal.html');});
accion(el('pregunta'),'submit',async()=>{
  await pedir('consultas',{asunto:el('asunto').value,descripcion:el('descripcion').value});
  el('pregunta').reset();el('pregunta').hidden=true;el('aviso').textContent='Consulta enviada.';await cargar();
});
el('nueva').onclick=()=>{el('pregunta').hidden=false;el('asunto').focus();};
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=async()=>{vista(b.dataset.vista);try{await cargar();}catch(e){el('aviso').textContent=e.message;}});
vista('ofertas');cargar().catch(e=>{if(e.message!=='Ingresa al portal del cliente.')el('aviso').textContent=e.message;});
