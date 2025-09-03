package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.MarcaRequest;
import tpo.dto.response.MarcaResponse;
import tpo.services.interfaces.IMarcaServicio;

@RestController
@RequestMapping(path = "/api/admin/marcas", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class MarcaAdminControlador {

    private final IMarcaServicio servicio;

    @GetMapping
    public Page<MarcaResponse> listar(Pageable pageable) {
        return servicio.listar(pageable);
    }

    @GetMapping("/{id}")
    public MarcaResponse detalle(@PathVariable Long id) {
        return servicio.detalle(id);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public MarcaResponse crear(@RequestBody @Valid MarcaRequest r) {
        return servicio.crear(r);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public MarcaResponse actualizar(@PathVariable Long id, @RequestBody @Valid MarcaRequest r) {
        return servicio.actualizar(id, r, /*parcial=*/false);
    }

    @PatchMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public MarcaResponse actualizarParcial(@PathVariable Long id, @RequestBody @Valid MarcaRequest r) {
        return servicio.actualizar(id, r, /*parcial=*/true);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
