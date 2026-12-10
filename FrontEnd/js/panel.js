api('dashboard').then(d=>{
  sel('#total-clientes').textContent=d.clientes;
  sel('#total-visitas').textContent=d.visitas;
  sel('#total-atencion').textContent=d.casos_pendientes;
}).catch(e=>aviso(e.message));
