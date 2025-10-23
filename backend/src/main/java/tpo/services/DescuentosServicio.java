package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tpo.dto.response.DescuentoResponse;
import tpo.entity.Descuento;
import tpo.repositories.interfaces.IDescuentoRepositorio;
import tpo.services.interfaces.IDescuentoServicio;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DescuentosServicio implements IDescuentoServicio {

    private final IDescuentoRepositorio repo;

    @Override
    public List<DescuentoResponse> listar() {
        return repo.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public DescuentoResponse crear(tpo.entity.Descuento d) {
        normalizarAlcance(d);
        var guardado = repo.save(d);
        return toResponse(guardado);
    }

    @Override
    @Transactional
    public DescuentoResponse actualizar(Long id, tpo.entity.Descuento d) {
        d.setId(id);
        normalizarAlcance(d);
        var actualizado = repo.save(d);
        return toResponse(actualizado);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        repo.deleteById(id);
    }

    private void normalizarAlcance(Descuento d) {
        int n = (d.getProducto() != null ? 1 : 0)
                + (d.getCategoria() != null ? 1 : 0)
                + (d.isEsGlobal() ? 1 : 0);
        if (n != 1) {
            throw new IllegalArgumentException("Definí exactamente un alcance: producto, categoría o global.");
        }
    }

    private DescuentoResponse toResponse(Descuento d) {
        return new DescuentoResponse(
                d.getId(),
                d.getNombre(),
                d.isActivo(),
                d.getFechaInicio(),
                d.getFechaFin(),
                d.getMinCompra(),
                d.getTipo() != null ? d.getTipo().name() : null,
                d.getValor(),
                d.isEsGlobal(),
                d.getProducto() != null ? d.getProducto().getId() : null,
                d.getProducto() != null ? d.getProducto().getNombre() : null,
                d.getCategoria() != null ? d.getCategoria().getId() : null,
                d.getCategoria() != null ? d.getCategoria().getNombre() : null
        );
    }
}
