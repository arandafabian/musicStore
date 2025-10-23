package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.response.DescuentoResponse;
import tpo.entity.Descuento;
import tpo.services.interfaces.IDescuentoServicio;

import java.util.List;

@RestController
@RequestMapping(path = "/api/admin/descuentos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class DecuentosAdminControlador {

    private final IDescuentoServicio servicio;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DescuentoResponse crear(@RequestBody Descuento d) {
        return servicio.crear(d);
    }

    @PutMapping("/{id}")
    public DescuentoResponse actualizar(@PathVariable Long id, @RequestBody Descuento d) {
        return servicio.actualizar(id, d);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}
