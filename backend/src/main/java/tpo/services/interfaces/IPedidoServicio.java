package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.CrearPedidoRequest;
import tpo.dto.response.PedidoResponse;
import tpo.dto.response.PedidoResumenResponse;

public interface IPedidoServicio {
    
    PedidoResponse crearPedido(CrearPedidoRequest request);
    
    Page<PedidoResumenResponse> obtenerHistorialPedidos(Pageable pageable);
    
    PedidoResponse obtenerDetallePedido(Long pedidoId);
}
