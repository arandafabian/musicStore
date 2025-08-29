package tpo.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "usuario") // Actualizado para coincidir con el nuevo schema
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // Actualizado para coincidir con el nuevo schema

    @Column(name = "nombre", nullable = false, length = 100)
    private String nombre;

    @Column(name = "apellido", nullable = false, length = 100)
    private String apellido;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "contrasena", nullable = false, length = 255)
    private String contrasena; // hash (BCrypt)

    // --- NUEVA RELACIÓN CON ROL ---
    // Un usuario tiene un rol. Muchos usuarios pueden tener el mismo rol.
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "id_rol", referencedColumnName = "id")
    private Rol rol;

    // --- RELACIONES EXISTENTES ---
    @OneToMany(mappedBy = "usuario")
    private List<Pedido> pedidos;

    @OneToMany(mappedBy = "usuario")
    private List<Producto> productos;

    @OneToMany(mappedBy = "usuario")
    private List<DireccionEnvio> direccionesEnvio;

    @OneToMany(mappedBy = "usuario")
    private List<MetodoPago> metodosPago;
}
