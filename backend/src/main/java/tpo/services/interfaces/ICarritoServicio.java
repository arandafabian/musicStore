package tpo.services.interfaces;

import tpo.dto.request.AgregarItemCarritoRequest;
import tpo.dto.response.CarritoResponse;

public interface ICarritoServicio {
    
    CarritoResponse obtenerCarrito();
    
    void agregarItem(AgregarItemCarritoRequest request);
    
    void eliminarItem(Long idProducto);
}
