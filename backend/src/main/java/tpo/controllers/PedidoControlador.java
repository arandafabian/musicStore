package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.CrearPedidoRequest;
import tpo.dto.response.PedidoResponse;
import tpo.dto.response.PedidoResumenResponse;
import tpo.services.interfaces.IPedidoServicio;

@RestController
@RequestMapping(path = "/api/pedidos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class PedidoControlador {

    private final IPedidoServicio pedidoServicio;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoResponse crearPedido(@RequestBody @Valid CrearPedidoRequest request) {
        return pedidoServicio.crearPedido(request);
    }

    @GetMapping
    public Page<PedidoResumenResponse> obtenerHistorialPedidos(
            @PageableDefault(size = 10, sort = "fecha") Pageable pageable) {
        return pedidoServicio.obtenerHistorialPedidos(pageable);
    }

    @GetMapping("/{id}")
    public PedidoResponse obtenerDetallePedido(@PathVariable Long id) {
        return pedidoServicio.obtenerDetallePedido(id);
    }
}
