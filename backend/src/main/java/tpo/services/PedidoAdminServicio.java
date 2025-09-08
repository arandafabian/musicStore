package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tpo.dto.response.PedidoAdminResponse;
import tpo.entity.DetallePedido;
import tpo.entity.Pedido;
import tpo.repositories.interfaces.IPedidoRepositorio;
import tpo.services.interfaces.IPedidoAdminServicio;

@Service
@RequiredArgsConstructor
public class PedidoAdminServicio implements IPedidoAdminServicio {

    private final IPedidoRepositorio pedidoRepo;

    @Override
    @Transactional(readOnly = true)
    public Page<PedidoAdminResponse> listarTodosPedidos(Pageable pageable) {
        return pedidoRepo.findAllWithUsuario(pageable)
                .map(this::toPedidoAdminResponse);
    }

    private PedidoAdminResponse toPedidoAdminResponse(Pedido pedido) {
        Integer cantidadItems = pedido.getDetalles() != null 
            ? pedido.getDetalles().stream()
                .mapToInt(DetallePedido::getCantidad)
                .sum()
            : 0;

        return PedidoAdminResponse.builder()
                .id(pedido.getId())
                .fecha(pedido.getFecha())
                .total(pedido.getTotal())
                .estado(pedido.getEstado())
                .cantidadItems(cantidadItems)
                .usuarioId(pedido.getUsuario().getId())
                .usuarioEmail(pedido.getUsuario().getEmail())
                .usuarioNombre(pedido.getUsuario().getNombre())
                .usuarioApellido(pedido.getUsuario().getApellido())
                .build();
    }
}
