package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.CrearProductoRequest;
import tpo.dto.request.ActualizarProductoRequest;
import tpo.dto.response.InstrumentoResponse;
import tpo.services.interfaces.IInstrumentoServicio;

@RestController
@RequestMapping(path = "/api/productos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class ProductoAdminControlador {

    private final IInstrumentoServicio servicio;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public InstrumentoResponse crear(@RequestBody @Valid CrearProductoRequest r) {
        return servicio.crear(r);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public InstrumentoResponse actualizar(@PathVariable Long id, @RequestBody @Valid ActualizarProductoRequest r) {
        return servicio.actualizar(id, r, /*parcial=*/false);
    }

    @PatchMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public InstrumentoResponse actualizarParcial(@PathVariable Long id, @RequestBody @Valid ActualizarProductoRequest r) {
        return servicio.actualizar(id, r, /*parcial=*/true);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
