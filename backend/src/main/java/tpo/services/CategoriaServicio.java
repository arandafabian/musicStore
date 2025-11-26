// tpo/services/CategoriaServicio.java
package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.CategoriaRequest;
import tpo.dto.response.CategoriaResponse;
import tpo.entity.Categoria;
import tpo.repositories.interfaces.ICategoriaRepositorio;
import tpo.services.interfaces.ICategoriaServicio;

import static org.springframework.http.HttpStatus.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoriaServicio implements ICategoriaServicio {

    private final ICategoriaRepositorio repo;

    @Override
    public Page<CategoriaResponse> listar(Pageable pageable) {
        return repo.findAll(pageable).map(this::toResponse);
    }

    @Override
    public CategoriaResponse detalle(Long id) {
        var cat = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Categoría no encontrada"));
        return toResponse(cat);
    }

    @Override
    @Transactional
    public CategoriaResponse crear(CategoriaRequest r) {
        if (r.nombre() == null || r.nombre().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "El nombre es obligatorio");
        }
        if (repo.existsByNombreIgnoreCase(r.nombre())) {
            throw new ResponseStatusException(CONFLICT, "Ya existe una categoría con ese nombre");
        }
        var nueva = new Categoria();
        nueva.setNombre(r.nombre().trim());
        var guardada = repo.save(nueva);
        return toResponse(guardada);
    }

    @Override
    @Transactional
    public CategoriaResponse actualizar(Long id, CategoriaRequest r, boolean parcial) {
        var cat = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Categoría no encontrada"));

        if (!parcial) {
            if (r.nombre() == null || r.nombre().isBlank()) {
                throw new ResponseStatusException(BAD_REQUEST, "El nombre es obligatorio para PUT");
            }
        }
        if (!parcial || r.nombre() != null) {
            var nombre = r.nombre() == null ? null : r.nombre().trim();
            if (nombre != null && nombre.isBlank()) {
                throw new ResponseStatusException(BAD_REQUEST, "El nombre no puede estar vacío");
            }
            if (nombre != null && repo.existsByNombreIgnoreCaseAndIdNot(nombre, id)) {
                throw new ResponseStatusException(CONFLICT, "Ya existe una categoría con ese nombre");
            }
            if (nombre != null) cat.setNombre(nombre);
        }

        var guardada = repo.save(cat);
        return toResponse(guardada);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(NOT_FOUND, "Categoría no encontrada");
        }

        try {
            repo.deleteById(id);
            repo.flush();
        } catch (Exception e) {
            if (e.getCause() instanceof org.hibernate.exception.ConstraintViolationException
                    || e instanceof org.springframework.dao.DataIntegrityViolationException) {

                throw new ResponseStatusException(
                        CONFLICT,
                        "No se puede eliminar la categoría porque está siendo utilizada por productos."
                );
            }
            throw e;
        }
    }

    private CategoriaResponse toResponse(Categoria c) {
        return new CategoriaResponse(c.getId(), c.getNombre());
    }
}
