// tpo/services/MarcaServicio.java
package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.MarcaRequest;
import tpo.dto.response.MarcaResponse;
import tpo.entity.Marca;
import tpo.repositories.interfaces.IMarcaRepositorio;
import tpo.services.interfaces.IMarcaServicio;

import static org.springframework.http.HttpStatus.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MarcaServicio implements IMarcaServicio {

    private final IMarcaRepositorio repo;

    @Override
    public Page<MarcaResponse> listar(Pageable pageable) {
        return repo.findAll(pageable).map(this::toResponse);
    }

    @Override
    public MarcaResponse detalle(Long id) {
        var marca = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Marca no encontrada"));
        return toResponse(marca);
    }

    @Override
    @Transactional
    public MarcaResponse crear(MarcaRequest r) {
        if (r.nombre() == null || r.nombre().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "El nombre es obligatorio");
        }
        if (repo.existsByNombreIgnoreCase(r.nombre())) {
            throw new ResponseStatusException(CONFLICT, "Ya existe una marca con ese nombre");
        }
        var nueva = new Marca();
        nueva.setNombre(r.nombre().trim());
        var guardada = repo.save(nueva);
        return toResponse(guardada);
    }

    @Override
    @Transactional
    public MarcaResponse actualizar(Long id, MarcaRequest r, boolean parcial) {
        var marca = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Marca no encontrada"));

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
                throw new ResponseStatusException(CONFLICT, "Ya existe una marca con ese nombre");
            }
            if (nombre != null) marca.setNombre(nombre);
        }

        var guardada = repo.save(marca);
        return toResponse(guardada);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(NOT_FOUND, "Marca no encontrada");
        }

        try {
            repo.deleteById(id);
            repo.flush();
        } catch (Exception e) {
            if (e.getCause() instanceof org.hibernate.exception.ConstraintViolationException
                    || e instanceof org.springframework.dao.DataIntegrityViolationException) {

                throw new ResponseStatusException(
                        CONFLICT,
                        "No se puede eliminar la marca porque está siendo utilizada por productos."
                );
            }
            throw e;
        }
    }

    private MarcaResponse toResponse(Marca m) {
        return new MarcaResponse(m.getId(), m.getNombre());
    }
}
