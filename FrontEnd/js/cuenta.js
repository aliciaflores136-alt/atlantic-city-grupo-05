const miClave=sel('#mi-clave'), gestion=sel('#gestionar');
let sesion, elegido;
const valor=id=>sel(id).value;
function mostrarError(e){aviso(e.message);sel('#aviso').scrollIntoView({block:'nearest'});}
function iguales(nueva,confirmacion){
  if(nueva.value===confirmacion.value)return true;
  error(confirmacion,'Las contraseñas nuevas no coinciden.');confirmacion.focus();return false;
}
miClave.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!validar(miClave)||!iguales(sel('#nueva'),sel('#confirmacion')))return;
  const boton=miClave.querySelector('button');boton.disabled=true;
  try{
    await api('cuenta/clave','PUT',{actual:valor('#actual'),nueva:valor('#nueva'),confirmacion:valor('#confirmacion')});
    await api('logout','POST');
    alert('Contraseña actualizada. Ingresa nuevamente con tu nueva contraseña.');
    location.replace('../index.html');
  }catch(e){mostrarError(e);boton.disabled=false;}
});
const estadoTexto=e=>e==='A'?'Activa':'Inactiva';
async function cargarUsuarios(){
  const {usuarios}=await api('usuarios');
  const tabla=sel('#usuarios');tabla.textContent='';
  for(const u of usuarios){
    const tr=tabla.insertRow();
    for(const v of [u.NombreUsuario,u.Rol,estadoTexto(u.Estado),estadoTexto(u.EstadoEmpleado)])tr.insertCell().textContent=v;
    const celda=tr.insertCell();
    if(u.IdUsuario===sesion.IdUsuario){celda.textContent='Mi cuenta';continue;}
    const boton=document.createElement('button');boton.type='button';boton.className='secundario';boton.textContent='Gestionar';
    boton.addEventListener('click',()=>{
      elegido=u;gestion.reset();sel('#seleccion').textContent='Gestionar: '+u.NombreUsuario;
      sel('#estado').value=u.Estado;gestion.hidden=false;mostrarOperacion();sel('#operacion').focus();
    });celda.append(boton);
  }
}
function mostrarOperacion(){
  const clave=valor('#operacion')==='clave';
  for(const [grupo,campo] of [['#campo-nueva','#admin-nueva'],['#campo-confirmar','#admin-confirmar']]){
    sel(grupo).hidden=!clave;sel(campo).disabled=!clave;sel(campo).required=clave;
  }
  sel('#campo-estado').hidden=clave;sel('#estado').disabled=clave;sel('#estado').required=!clave;
}
sel('#operacion').addEventListener('change',mostrarOperacion);
sel('#cancelar').addEventListener('click',()=>{gestion.reset();gestion.hidden=true;elegido=null;});
gestion.addEventListener('submit',async e=>{
  e.preventDefault();if(!elegido||!validar(gestion))return;
  const clave=valor('#operacion')==='clave';
  if(clave&&!iguales(sel('#admin-nueva'),sel('#admin-confirmar')))return;
  const boton=gestion.querySelector('button:not([type=button])');boton.disabled=true;
  const actual=valor('#admin-actual');
  try{
    const datos=clave?{actual,nueva:valor('#admin-nueva'),confirmacion:valor('#admin-confirmar')}:{actual,Estado:valor('#estado')};
    const r=await api('usuarios/'+encodeURIComponent(elegido.IdUsuario)+'/'+(clave?'clave':'estado'),'PUT',datos);
    gestion.reset();gestion.hidden=true;elegido=null;aviso(r.mensaje);await cargarUsuarios();
    sel('#aviso').scrollIntoView({block:'nearest'});
  }catch(e){mostrarError(e);}finally{boton.disabled=false;}
});
api('sesion').then(async ({usuario})=>{
  sesion=usuario;sel('#identidad').textContent=usuario.NombreUsuario+' · '+usuario.Rol;
  miClave.hidden=false;miClave.querySelector('button').disabled=false;
  if(usuario.Rol==='Administrador'){sel('#administracion').hidden=false;await cargarUsuarios();}
}).catch(mostrarError);
