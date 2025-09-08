package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tpo.dto.response.PedidoAdminResponse;
import tpo.services.interfaces.IPedidoAdminServicio;

@RestController
@RequestMapping(path = "/api/admin/pedidos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class PedidoAdminControlador {

    private final IPedidoAdminServicio pedidoAdminServicio;

    @GetMapping
    public Page<PedidoAdminResponse> listarTodosPedidos(
            @PageableDefault(size = 20, sort = "fecha") Pageable pageable) {
        return pedidoAdminServicio.listarTodosPedidos(pageable);
    }
}
