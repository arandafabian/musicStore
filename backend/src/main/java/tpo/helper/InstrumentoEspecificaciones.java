package tpo.helper;

import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.JoinType;
import tpo.entity.Instrumento;

import java.math.BigDecimal;

public class InstrumentoEspecificaciones {

    public static Specification<Instrumento> stockMayorQue(Integer min) {
        return (root, q, cb) -> min == null ? null : cb.greaterThan(root.get("stock"), min);
    }

    public static Specification<Instrumento> qLike(String qtext) {
        return (root, q, cb) -> {
            if (qtext == null || qtext.isBlank()) return null;
            String like = "%" + qtext.toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("nombre")), like),
                    cb.like(cb.lower(root.get("descripcion")), like)
            );
        };
    }

    public static Specification<Instrumento> categoriaEq(Long idCategoria) {
        return (root, q, cb) -> {
            if (idCategoria == null) return null;
            var cat = root.join("categoria", JoinType.INNER);
            return cb.equal(cat.get("id"), idCategoria);
        };
    }

    public static Specification<Instrumento> marcaEq(Long idMarca) {
        return (root, q, cb) -> {
            if (idMarca == null) return null;
            var marca = root.join("marca", JoinType.INNER);
            return cb.equal(marca.get("id"), idMarca);
        };
    }

    public static Specification<Instrumento> precioMin(BigDecimal min) {
        return (root, q, cb) -> min == null ? null : cb.greaterThanOrEqualTo(root.get("precio"), min);
    }

    public static Specification<Instrumento> precioMax(BigDecimal max) {
        return (root, q, cb) -> max == null ? null : cb.lessThanOrEqualTo(root.get("precio"), max);
    }
}
