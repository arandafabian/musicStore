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

    public record PrecioConDescuento(BigDecimal original, BigDecimal final_, Descuento aplicado){}

    public PrecioConDescuento calcularPrecioProducto(Producto p) {
        var now = LocalDateTime.now();
        Long catId = (p.getCategoria() != null ? p.getCategoria().getId() : null);
        Long marcaId = (p.getMarca() != null ? p.getMarca().getId() : null);

        List<Descuento> candidatos = descuentoRepo.findVigentesFor(now, catId, marcaId);

        // Prioridad: marca > categoría > global. Y dentro de cada grupo, el que más ahorro genere.
        return candidatos.stream()
                .sorted(Comparator.<Descuento>comparingInt(d ->
                                d.getMarca()!=null ? 0 : (d.getCategoria()!=null ? 1 : (d.isEsGlobal()?2:3)))
                        .thenComparing(d -> ahorro(p.getPrecio(), d)).reversed())
                .findFirst()
                .map(d -> {
                    BigDecimal finalPrice = aplicar(p.getPrecio(), d);
                    return new PrecioConDescuento(p.getPrecio(), finalPrice, d);
                })
                .orElseGet(() -> new PrecioConDescuento(p.getPrecio(), p.getPrecio(), null));
    }

    private BigDecimal aplicar(BigDecimal precio, Descuento d) {
        if (d.getTipo() == Descuento.Tipo.PERCENT) {
            var off = precio.multiply(d.getValor()).movePointLeft(2); // valor=10 => 10%
            var r = precio.subtract(off);
            return r.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : r;
        } else { // FIXED
            var r = precio.subtract(d.getValor());
            return r.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : r;
        }
    }

    private BigDecimal ahorro(BigDecimal precio, Descuento d) {
        return precio.subtract(aplicar(precio, d));
    }
}
