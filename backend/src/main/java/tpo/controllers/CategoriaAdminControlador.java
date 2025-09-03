package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.CategoriaRequest;
import tpo.dto.response.CategoriaResponse;
import tpo.services.interfaces.ICategoriaServicio;

@RestController
@RequestMapping(path = "/api/admin/categorias", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class CategoriaAdminControlador {

    private final ICategoriaServicio servicio;

    @GetMapping
    public Page<CategoriaResponse> listar(Pageable pageable) {
        return servicio.listar(pageable);
    }

    @GetMapping("/{id}")
    public CategoriaResponse detalle(@PathVariable Long id) {
        return servicio.detalle(id);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaResponse crear(@RequestBody @Valid CategoriaRequest r) {
        return servicio.crear(r);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CategoriaResponse actualizar(@PathVariable Long id, @RequestBody @Valid CategoriaRequest r) {
        return servicio.actualizar(id, r, /*parcial=*/false);
    }

    @PatchMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CategoriaResponse actualizarParcial(@PathVariable Long id, @RequestBody @Valid CategoriaRequest r) {
        return servicio.actualizar(id, r, /*parcial=*/true);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
