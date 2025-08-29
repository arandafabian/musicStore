package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.ActualizarProductoRequest;
import tpo.dto.request.CrearProductoRequest;
import tpo.dto.request.ProductoFiltro;
import tpo.dto.response.ProductoResponse;

// Esta interfaz reemplaza a IInstrumentoServicio
public interface IProductoServicio {
    Page<ProductoResponse> listar(ProductoFiltro filtro, Pageable pageable);
    ProductoResponse detalle(Long id);
    ProductoResponse crear(CrearProductoRequest r);
    ProductoResponse actualizar(Long id, ActualizarProductoRequest r, boolean parcial);
    void eliminar(Long id);
}
