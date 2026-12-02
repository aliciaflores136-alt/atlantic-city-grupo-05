api('sesion').then(({usuario}) => {
  sel('#configurar').hidden = usuario.Rol !== 'Administrador';
}).catch(error => aviso(error.message));
