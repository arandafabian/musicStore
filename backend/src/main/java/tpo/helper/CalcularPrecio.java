package tpo.helper;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import tpo.entity.Descuento;
import tpo.entity.Producto;
import tpo.repositories.interfaces.IDescuentoRepositorio;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CalcularPrecio {

    private final IDescuentoRepositorio descuentoRepo;

    public record PrecioConDescuento(BigDecimal original,
                                     BigDecimal final_,
                                     Descuento aplicado){}

    public PrecioConDescuento calcularPrecioProducto(Producto p) {

        LocalDateTime now = LocalDateTime.now();

        Long catId   = p.getCategoria() != null ? p.getCategoria().getId() : null;
        Long marcaId = p.getMarca() != null ? p.getMarca().getId() : null;

        List<Descuento> candidatos =
                descuentoRepo.findVigentesFor(now, catId, marcaId);

        if (candidatos.isEmpty()) {
            return new PrecioConDescuento(p.getPrecio(), p.getPrecio(), null);
        }

        Descuento mejor = seleccionarMejorDescuento(candidatos, p.getPrecio());

        BigDecimal precioFinal = aplicarDescuento(p.getPrecio(), mejor);

        return new PrecioConDescuento(p.getPrecio(), precioFinal, mejor);
    }


    private Descuento seleccionarMejorDescuento(List<Descuento> lista, BigDecimal precio) {

        return lista.stream()
                .max(Comparator.comparingInt(this::prioridad)
                        .thenComparing(d -> ahorro(precio, d)))
                .orElse(null);
    }

    private int prioridad(Descuento d) {
        if (d.getMarca() != null) return 3;      // primero marca
        if (d.getCategoria() != null) return 2;  // después categoría
        if (d.isEsGlobal()) return 1;            // luego global
        return 0;                                // otros (por si acaso)
    }

    private BigDecimal aplicarDescuento(BigDecimal precio, Descuento d) {
        if (d.getTipo() == Descuento.Tipo.PERCENT) {
            BigDecimal off = precio.multiply(d.getValor()).divide(BigDecimal.valueOf(100));
            return precio.subtract(off).max(BigDecimal.ZERO);
        } else {
            return precio.subtract(d.getValor()).max(BigDecimal.ZERO);
        }
    }

    private BigDecimal ahorro(BigDecimal precio, Descuento d) {
        return precio.subtract(aplicarDescuento(precio, d));
    }
}
