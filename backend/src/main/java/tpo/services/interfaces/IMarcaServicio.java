package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.MarcaRequest;
import tpo.dto.response.MarcaResponse;

public interface IMarcaServicio {
    Page<MarcaResponse> listar(Pageable pageable);
    MarcaResponse detalle(Long id);
    MarcaResponse crear(MarcaRequest r);
    MarcaResponse actualizar(Long id, MarcaRequest r, boolean parcial);
    void eliminar(Long id);
}
