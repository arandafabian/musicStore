package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import tpo.entity.Producto;

// Este repositorio reemplaza a IInstrumentoRepositorio
public interface IProductoRepositorio extends JpaRepository<Producto, Long>, JpaSpecificationExecutor<Producto> {
}
