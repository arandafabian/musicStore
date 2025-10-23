package tpo.services.interfaces;

import tpo.dto.response.DescuentoResponse;
import tpo.entity.Descuento;
import java.util.List;

public interface IDescuentoServicio {
    List<DescuentoResponse> listar();
    DescuentoResponse crear(Descuento descuento);
    DescuentoResponse actualizar(Long id, Descuento descuento);
    void eliminar(Long id);
}
