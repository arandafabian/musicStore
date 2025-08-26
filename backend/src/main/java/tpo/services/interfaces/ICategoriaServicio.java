package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.CategoriaRequest;
import tpo.dto.response.CategoriaResponse;

public interface ICategoriaServicio {
    Page<CategoriaResponse> listar(Pageable pageable);
    CategoriaResponse detalle(Long id);
    CategoriaResponse crear(CategoriaRequest r);
    CategoriaResponse actualizar(Long id, CategoriaRequest r, boolean parcial);
    void eliminar(Long id);
}
