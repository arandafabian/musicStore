package tpo.services.interfaces;

import tpo.dto.request.CrearResenaRequest;
import tpo.dto.response.ResenaResponse;
import java.util.List;

public interface IResenaServicio {
    List<ResenaResponse> obtenerResenasPorProducto(Long productoId);
    ResenaResponse crearResena(CrearResenaRequest request, String userEmail) throws Exception;
}
