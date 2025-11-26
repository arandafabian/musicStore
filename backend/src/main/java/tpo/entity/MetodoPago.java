package tpo.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "metodo_pago")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MetodoPago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String tipo;

    @Column(name = "proveedor", nullable = true, length = 100)
    private String proveedor;

    @Column(name = "titular", length = 200)
    private String titular;

    @Column(name = "dni", length = 20)
    private String dni;

    @Column(name = "numero", length = 20)
    private String numero;

    @Column(name = "vencimiento", length = 10)
    private String vencimiento;

    @Column(name = "cvv", length = 4)
    private String cvv;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;
}
