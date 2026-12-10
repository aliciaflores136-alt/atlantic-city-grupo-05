const assert=require('node:assert/strict');
const {ahora}=require('../servidor/reglas');

// Se ejecuta desde el recorrido de integración en su base de ensayo.
async function probarPortal(base,personal) {
  function navegador(){
    let cookie='';
    return async(ruta,datos,estado=200)=>{
      const respuesta=await fetch(base+'/api/'+ruta,{method:datos?'POST':'GET',
        headers:{Cookie:cookie,'Content-Type':'application/json'},body:datos?JSON.stringify(datos):undefined});
      if(respuesta.headers.has('set-cookie'))cookie=respuesta.headers.get('set-cookie').split(';')[0];
      const resultado=await respuesta.json();
      assert.equal(respuesta.status,estado,ruta+' · '+(resultado.mensaje||''));
      return resultado;
    };
  }
  const primero=navegador(),segundo=navegador();
  await primero('portal/inicio',null,401);
  for(const [codigo,acceder] of [['C002',primero],['C001',segundo]]){
    const {clave}=await personal('clientes/'+codigo+'/acceso-portal','POST',{});
    await acceder('portal/ingresar',{clave});
  }
  await primero('atenciones',null,401);
  const asunto='Consulta de verificación';
  await primero('portal/consultas',{asunto,descripcion:'¿Cuál es la vigencia?'},201);
  const caso=(await primero('portal/inicio')).consultas.find(c=>c.Asunto===asunto);
  assert.equal(caso.Estado,'Pendiente');
  assert.ok(!(await segundo('portal/inicio')).consultas.some(c=>c.IdAtencion===caso.IdAtencion));
  await personal('atenciones/'+caso.IdAtencion+'/seguimientos','POST',{
    FechaSeguimiento:ahora(),Estado:'Resuelto',Respuesta:'Revisa Mis promociones.'},201);
  const actualizado=(await primero('portal/inicio')).consultas.find(c=>c.IdAtencion===caso.IdAtencion);
  assert.equal(actualizado.Respuesta,'Revisa Mis promociones.');
  assert.equal(actualizado.Estado,'Resuelto');
  await personal('clientes/C002/acceso-portal','POST',{});
  await primero('portal/inicio',null,401);
  await segundo('portal/salir',{});
  await segundo('portal/inicio',null,401);
}
module.exports={probarPortal};
