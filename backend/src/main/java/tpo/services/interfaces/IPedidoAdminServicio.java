package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.response.PedidoAdminResponse;

public interface IPedidoAdminServicio {
    
    Page<PedidoAdminResponse> listarTodosPedidos(Pageable pageable);
}
