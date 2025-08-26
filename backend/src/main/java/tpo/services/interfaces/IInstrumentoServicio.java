package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.ActualizarProductoRequest;
import tpo.dto.request.CrearProductoRequest;
import tpo.dto.request.ProductoFiltro;
import tpo.dto.response.InstrumentoResponse;

public interface IInstrumentoServicio {
    Page<InstrumentoResponse> listar(ProductoFiltro filtro, Pageable pageable);
    InstrumentoResponse detalle(Long id);
    InstrumentoResponse crear(CrearProductoRequest r);
    InstrumentoResponse actualizar(Long id, ActualizarProductoRequest r, boolean parcial);
    void eliminar(Long id);
}
