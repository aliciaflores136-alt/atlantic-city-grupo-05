const {randomBytes,createHash}=require('node:crypto');
const {uno,filas,insertar,registro}=require('./consultas');
const {fallo,texto,id,ahora}=require('./reglas');
const huella = clave => createHash('sha256').update(clave).digest('hex');

function instalarPortal(ruta) {
  const sesiones=new Map();
  const cookie=r=>(r.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('ac_cliente='))?.slice(11);
  const opciones={httpOnly:true,sameSite:'strict',path:'/api/portal'};
  ruta('post','clientes/:id/acceso-portal',async(c,r,u)=>{
    if(u.Rol!=='Administrador') fallo('Se requiere el rol Administrador.',403);
    const cliente=await registro(c,'CLIENTES','IdCliente',r.params.id,true);
    if(cliente.Estado!=='A') fallo('El cliente está inactivo.');
    const clave=randomBytes(18).toString('base64url');
    await c.execute('DELETE FROM ACCESOS_CLIENTES WHERE IdCliente=?',[cliente.IdCliente]);
    await insertar(c,'ACCESOS_CLIENTES',{IdCliente:cliente.IdCliente,Huella:huella(clave)});
    return {clave};
  });
  async function identificar(c,r) {
    const token=cookie(r),sesion=sesiones.get(token);
    if(!sesion||sesion.fin<=Date.now()) fallo('Ingresa al portal del cliente.',401);
    const cliente=await buscar(c,sesion.huella);
    if(!cliente) { sesiones.delete(token); fallo('Ingresa nuevamente al portal.',401); }
    return cliente;
  }
  function buscar(c,valor) {
    return uno(c,"SELECT c.IdCliente,c.Nombres FROM CLIENTES c JOIN ACCESOS_CLIENTES a ON a.IdCliente=c.IdCliente WHERE a.Huella=? AND c.Estado='A'",[valor]);
  }
  ruta('post','portal/ingresar',async(c,r,u,res)=>{
    const valor=huella(texto(r.body.clave,100,'clave personal'));
    if(!await buscar(c,valor)) fallo('Revisa tu clave personal.',401);
    for(const [token,s] of sesiones) if(s.fin<=Date.now()) sesiones.delete(token);
    sesiones.delete(cookie(r));
    const token=randomBytes(32).toString('hex'),duracion=3600000;
    sesiones.set(token,{huella:valor,fin:Date.now()+duracion});
    res.cookie('ac_cliente',token,{...opciones,maxAge:duracion});
    return {mensaje:'Ingreso correcto'};
  },{publica:true});
  ruta('get','portal/inicio',async(c,r)=>{
    const cliente=await identificar(c,r);
    const promociones=await filas(c,`SELECT DISTINCT p.Nombre,p.Beneficio,p.FechaFin FROM CLIENTES_PROMOCIONES a
      JOIN PROMOCIONES p ON p.IdPromocion=a.IdPromocion WHERE a.IdCliente=? AND p.Estado='A'
      AND ? BETWEEN p.FechaInicio AND p.FechaFin ORDER BY p.FechaFin,p.Nombre`,[cliente.IdCliente,ahora().slice(0,10)]);
    const consultas=await filas(c,`SELECT a.IdAtencion,a.Asunto,a.Descripcion,a.Estado,
      (SELECT s.Respuesta FROM SEGUIMIENTOS_ATENCIONES s WHERE s.IdAtencion=a.IdAtencion
       ORDER BY s.FechaSeguimiento DESC,s.IdSeguimiento DESC LIMIT 1) AS Respuesta
      FROM ATENCIONES a WHERE a.IdCliente=? AND a.IdUsuarioRegistro IS NULL ORDER BY a.FechaAtencion DESC,a.IdAtencion DESC`,[cliente.IdCliente]);
    return {nombre:cliente.Nombres,promociones,consultas};
  },{publica:true});
  ruta('post','portal/consultas',async(c,r)=>{
    const cliente=await identificar(c,r);
    await insertar(c,'ATENCIONES',{IdAtencion:id('S'),IdCliente:cliente.IdCliente,FechaAtencion:ahora(),TipoAtencion:'Consulta',
      Estado:'Pendiente',Asunto:texto(r.body.asunto,100,'asunto'),Descripcion:texto(r.body.descripcion,600,'consulta')});
    return {mensaje:'Consulta enviada al personal de atención.'};
  },{publica:true,estado:201});
  ruta('post','portal/salir',(c,r,u,res)=>{
    sesiones.delete(cookie(r));res.clearCookie('ac_cliente',opciones);return {mensaje:'Sesión cerrada'};
  },{publica:true});
}
module.exports={instalarPortal};
