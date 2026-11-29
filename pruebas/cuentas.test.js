const test=require('node:test');
const assert=require('node:assert/strict');
const {hash,coincide}=require('../servidor/reglas');
const {instalar}=require('../servidor/api');
// Simulación de la conexión: no toca MySQL ni usuarios reales.
test('Cambio propio, permisos, restablecimiento y estado de cuentas',async()=>{
  const clave='PruebaInicial-123', nueva='PruebaNueva-456', otra='PruebaOtra-789';
  const h=await hash(clave);
  const cuentas=[{IdUsuario:'U1',IdEmpleado:'E1',NombreUsuario:'admin',Rol:'Administrador',Estado:'A',ClaveHash:h},{IdUsuario:'U2',IdEmpleado:'E2',NombreUsuario:'operador',Rol:'Operador',Estado:'A',ClaveHash:h}];
  const empleados=[{IdEmpleado:'E1',Estado:'A'},{IdEmpleado:'E2',Estado:'A'}];
  const empleado=u=>empleados.find(e=>e.IdEmpleado===u.IdEmpleado);
  const c={async execute(sql,args=[]){
    let r;
    if(sql.startsWith('SELECT u.IdUsuario,u.IdEmpleado'))r=cuentas.filter(u=>u.IdUsuario===args[0]&&u.Estado==='A'&&empleado(u).Estado==='A').map(u=>({...u}));
    else if(sql.startsWith('SELECT u.*,e.Estado'))r=cuentas.filter(u=>u.NombreUsuario===args[0]).map(u=>({...u,EstadoEmpleado:empleado(u).Estado}));
    else if(sql.startsWith('SELECT u.IdUsuario,u.NombreUsuario'))r=cuentas.map(({IdUsuario,NombreUsuario,Rol,Estado,IdEmpleado})=>({IdUsuario,NombreUsuario,Rol,Estado,EstadoEmpleado:empleados.find(e=>e.IdEmpleado===IdEmpleado).Estado}));
    else if(sql.startsWith('SELECT * FROM USUARIOS'))r=cuentas.filter(u=>u.IdUsuario===args[0]).map(u=>({...u}));
    else if(sql.startsWith('SELECT * FROM EMPLEADOS'))r=empleados.filter(e=>e.IdEmpleado===args[0]);
    else if(sql.startsWith('UPDATE USUARIOS SET ClaveHash')){cuentas.find(u=>u.IdUsuario===args[1]).ClaveHash=args[0];r={affectedRows:1};}
    else if(sql.startsWith('UPDATE USUARIOS SET Estado')){cuentas.find(u=>u.IdUsuario===args[1]).Estado=args[0];r={affectedRows:1};}
    else throw new Error('SQL no contemplado: '+sql);
    return [r];
  }};
  const rutas=new Map(),app={};
  for(const m of ['get','post','put','delete'])app[m]=(p,fn)=>rutas.set(m+' '+p,fn);
  instalar(app,{transaccion:fn=>fn(c)});
  async function llamar(m,p,{token='',body={},id}={}){
    let estado=200,datos,cookie;
    const res={status(n){estado=n;return this;},json(d){datos=d;},cookie(n,v){cookie=v;},clearCookie(){cookie='';}};
    await rutas.get(m+' /api/'+p)({headers:{cookie:'ac_sid='+token},body,params:{id}},res,e=>{estado=e.estado||500;datos={mensaje:e.message};});
    return {estado,datos,cookie};
  }
  const login=async(usuario,clave)=>llamar('post','login',{body:{usuario,clave}});
  const admin=(await login('admin',clave)).cookie, op=(await login('operador',clave)).cookie;
  assert.ok(admin&&op);
  assert.equal((await llamar('get','usuarios',{token:op})).estado,403);
  assert.equal((await llamar('put','usuarios/:id/clave',{token:op,id:'U1',body:{actual:clave,nueva,confirmacion:nueva}})).estado,403);
  assert.equal((await llamar('put','usuarios/:id/estado',{token:op,id:'U1',body:{actual:clave,Estado:'I'}})).estado,403);
  assert.equal((await llamar('put','cuenta/clave',{token:op,body:{actual:'incorrecta',nueva,confirmacion:nueva}})).estado,400);
  assert.equal((await llamar('put','cuenta/clave',{token:op,body:{actual:clave,nueva,confirmacion:'distinta'}})).estado,400);
  assert.equal((await llamar('put','cuenta/clave',{token:op,body:{actual:clave,nueva:'corta',confirmacion:'corta'}})).estado,400);
  assert.equal((await llamar('put','cuenta/clave',{token:op,body:{actual:clave,nueva,confirmacion:nueva}})).estado,200);
  assert.equal(await coincide(nueva,cuentas[1].ClaveHash),true);
  assert.equal((await llamar('get','sesion',{token:op})).estado,401);
  assert.equal((await login('operador',clave)).estado,401);
  const op2=(await login('operador',nueva)).cookie;assert.ok(op2);
  const listado=await llamar('get','usuarios',{token:admin});assert.equal(listado.estado,200);assert.equal(listado.datos.usuarios.length,2);assert.ok(listado.datos.usuarios.every(u=>!('ClaveHash' in u)));
  assert.ok(!('ClaveHash' in (await llamar('get','sesion',{token:admin})).datos.usuario));
  assert.equal((await llamar('put','usuarios/:id/clave',{token:admin,id:'U2',body:{actual:'incorrecta',nueva:otra,confirmacion:otra}})).estado,400);
  assert.equal((await llamar('put','usuarios/:id/clave',{token:admin,id:'U2',body:{actual:clave,nueva:otra,confirmacion:otra}})).estado,200);
  assert.equal((await llamar('get','sesion',{token:op2})).estado,401);
  const op3=(await login('operador',otra)).cookie;assert.ok(op3);
  assert.equal((await llamar('put','usuarios/:id/estado',{token:admin,id:'U1',body:{actual:clave,Estado:'I'}})).estado,400);
  assert.equal((await llamar('put','usuarios/:id/estado',{token:admin,id:'U2',body:{actual:clave,Estado:'I'}})).estado,200);
  assert.equal((await llamar('get','sesion',{token:op3})).estado,401);
  assert.equal((await login('operador',otra)).estado,401);
  empleados[1].Estado='I';
  assert.equal((await llamar('put','usuarios/:id/estado',{token:admin,id:'U2',body:{actual:clave,Estado:'A'}})).estado,400);
  empleados[1].Estado='A';
  assert.equal((await llamar('put','usuarios/:id/estado',{token:admin,id:'U2',body:{actual:clave,Estado:'A'}})).estado,200);
  assert.equal((await login('operador',otra)).estado,200);
});
