package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.AgregarItemCarritoRequest;
import tpo.dto.response.CarritoResponse;
import tpo.services.interfaces.ICarritoServicio;

@RestController
@RequestMapping(path = "/api/carrito", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class CarritoControlador {

    private final ICarritoServicio carritoServicio;

    @GetMapping
    public CarritoResponse obtenerCarrito() {
        return carritoServicio.obtenerCarrito();
    }

    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public void agregarItem(@RequestBody @Valid AgregarItemCarritoRequest request) {
        carritoServicio.agregarItem(request);
    }

    @DeleteMapping("/items/{idProducto}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarItem(@PathVariable Long idProducto) {
        carritoServicio.eliminarItem(idProducto);
    }
}
