package tpo.services.interfaces;

import tpo.dto.response.ResenaResponse;
import java.util.List;

public interface IResenaServicio {
    List<ResenaResponse> obtenerResenasPorProducto(Long productoId);
}
