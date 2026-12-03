USE atlantic_city;
CREATE TABLE IF NOT EXISTS ACCESOS_CLIENTES (
    IdCliente VARCHAR(10) PRIMARY KEY,
    Huella CHAR(64) NOT NULL UNIQUE,
    FOREIGN KEY (IdCliente) REFERENCES CLIENTES(IdCliente)
) ENGINE=InnoDB;
-- Una consulta enviada por el cliente todavía no tiene empleado ni usuario registrador.
ALTER TABLE ATENCIONES MODIFY IdEmpleado VARCHAR(10) NULL, MODIFY IdUsuarioRegistro VARCHAR(10) NULL;
