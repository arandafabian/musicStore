package tpo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity @Table(name="descuento")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Descuento {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable=false, length=120)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(nullable=false, length=20)
    private Tipo tipo; // PERCENT | FIXED

    @Column(nullable=false, precision = 12, scale = 2)
    private BigDecimal valor;

    @Column(name="fecha_inicio", nullable=false)
    private LocalDateTime fechaInicio;

    @Column(name="fecha_fin", nullable=false)
    private LocalDateTime fechaFin;

    @Column(nullable=false)
    private boolean activo = true;

    // Alcance
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="id_producto")
    private Producto producto; // opcional

    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="id_categoria")
    private Categoria categoria; // opcional

    @Column(name="es_global", nullable=false)
    private boolean esGlobal = false;

    // Reglas de carrito (opcional)
    @Column(name="min_compra", precision = 12, scale = 2)
    private BigDecimal minCompra;

    public enum Tipo { PERCENT, FIXED }
}
