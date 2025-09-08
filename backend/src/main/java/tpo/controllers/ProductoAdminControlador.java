package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.CrearProductoRequest;
import tpo.dto.request.ActualizarProductoRequest;
import tpo.dto.response.ProductoResponse;
import tpo.services.interfaces.IProductoServicio;

@RestController
@RequestMapping(path = "api/admin/productos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class ProductoAdminControlador {

    private final IProductoServicio servicio;

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoResponse crear(@RequestBody @Valid CrearProductoRequest r) {
        return servicio.crear(r);
    }

    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ProductoResponse actualizar(@PathVariable Long id, @RequestBody @Valid ActualizarProductoRequest r) {
        return servicio.actualizar(id, r, false);
    }
    
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
