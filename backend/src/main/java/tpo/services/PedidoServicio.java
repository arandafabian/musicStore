package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.CrearPedidoRequest;
import tpo.dto.response.*;
import tpo.entity.*;
import tpo.repositories.interfaces.*;
import tpo.services.interfaces.IPedidoServicio;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoServicio implements IPedidoServicio {

    private final IPedidoRepositorio pedidoRepo;
    private final IDetallePedidoRepositorio detallePedidoRepo;
    private final ICarritoRepositorio carritoRepo;
    private final IItemCarritoRepositorio itemCarritoRepo;
    private final IDireccionEnvioRepositorio direccionEnvioRepo;
    private final IMetodoPagoRepositorio metodoPagoRepo;
    private final IUsuarioRepositorio usuarioRepo;

    // --- Método auxiliar para obtener el usuario autenticado ---
    private Usuario getUsuarioAutenticado() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario autenticado no encontrado."));
    }

    @Override
    @Transactional
    public PedidoResponse crearPedido(CrearPedidoRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        // Verificar que la dirección de envío pertenece al usuario
        DireccionEnvio direccion = direccionEnvioRepo.findByIdAndUsuarioId(request.idDireccionEnvio(), usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                    String.format("Dirección de envío con ID %d no encontrada para el usuario %d (%s)", 
                        request.idDireccionEnvio(), usuario.getId(), usuario.getEmail())));

        // Verificar que el método de pago pertenece al usuario
        MetodoPago metodoPago = metodoPagoRepo.findByIdAndUsuarioId(request.idMetodoPago(), usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                    String.format("Método de pago con ID %d no encontrado para el usuario %d (%s)", 
                        request.idMetodoPago(), usuario.getId(), usuario.getEmail())));

        // Obtener el carrito con items
        Carrito carrito = carritoRepo.findByUsuarioIdWithItems(usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Carrito no encontrado"));

        // Verificar que el carrito no esté vacío
        if (carrito.getItems() == null || carrito.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito está vacío");
        }

        // Calcular total del pedido
        BigDecimal total = carrito.getItems().stream()
                .map(item -> item.getProducto().getPrecio().multiply(BigDecimal.valueOf(item.getCantidad())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Crear el pedido
        Pedido pedido = Pedido.builder()
                .usuario(usuario)
                .fecha(LocalDateTime.now())
                .total(total)
                .estado("PENDIENTE")
                .direccionEnvio(direccion)
                .metodoPago(metodoPago)
                .detalles(new ArrayList<>())
                .build();

        pedido = pedidoRepo.save(pedido);

        // Crear detalles del pedido a partir del carrito
        List<DetallePedido> detalles = new ArrayList<>();
        for (ItemCarrito item : carrito.getItems()) {
            BigDecimal subtotal = item.getProducto().getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()));
            
            DetallePedido detalle = DetallePedido.builder()
                    .pedido(pedido)
                    .producto(item.getProducto())
                    .cantidad(item.getCantidad())
                    .precioUnitario(item.getProducto().getPrecio())
                    .subtotal(subtotal)
                    .build();
            
            detalles.add(detalle);
        }

        detallePedidoRepo.saveAll(detalles);
        pedido.setDetalles(detalles);

        // Limpiar el carrito después de crear el pedido
        carrito.getItems().clear();
        carritoRepo.save(carrito);

        return toPedidoResponse(pedido);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<PedidoResumenResponse> obtenerHistorialPedidos(Pageable pageable) {
        Usuario usuario = getUsuarioAutenticado();
        
        return pedidoRepo.findByUsuarioIdOrderByFechaDesc(usuario.getId(), pageable)
                .map(this::toPedidoResumenResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PedidoResponse obtenerDetallePedido(Long pedidoId) {
        Usuario usuario = getUsuarioAutenticado();
        
        Pedido pedido = pedidoRepo.findByIdAndUsuarioIdWithDetails(pedidoId, usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));

        return toPedidoResponse(pedido);
    }

    private PedidoResponse toPedidoResponse(Pedido pedido) {
        List<DetallePedidoResponse> detallesResponse = pedido.getDetalles().stream()
                .map(this::toDetalleResponse)
                .toList();

        return PedidoResponse.builder()
                .id(pedido.getId())
                .fecha(pedido.getFecha())
                .total(pedido.getTotal())
                .estado(pedido.getEstado())
                .direccionEnvio(toDireccionResponse(pedido.getDireccionEnvio()))
                .metodoPago(toMetodoPagoResponse(pedido.getMetodoPago()))
                .detalles(detallesResponse)
                .build();
    }

    private PedidoResumenResponse toPedidoResumenResponse(Pedido pedido) {
        Integer cantidadItems = pedido.getDetalles() != null 
            ? pedido.getDetalles().stream()
                .mapToInt(DetallePedido::getCantidad)
                .sum()
            : 0;

        return PedidoResumenResponse.builder()
                .id(pedido.getId())
                .fecha(pedido.getFecha())
                .total(pedido.getTotal())
                .estado(pedido.getEstado())
                .cantidadItems(cantidadItems)
                .build();
    }

    private DetallePedidoResponse toDetalleResponse(DetallePedido detalle) {
        return DetallePedidoResponse.builder()
                .idProducto(detalle.getProducto().getId())
                .nombreProducto(detalle.getProducto().getNombre())
                .cantidad(detalle.getCantidad())
                .precioUnitario(detalle.getPrecioUnitario())
                .subtotal(detalle.getSubtotal())
                .build();
    }

    private DireccionEnvioResponse toDireccionResponse(DireccionEnvio direccion) {
        return new DireccionEnvioResponse(
                direccion.getId(),
                direccion.getCalle(),
                direccion.getNumero(),
                direccion.getCiudad(),
                direccion.getCp()
        );
    }

    private MetodoPagoResponse toMetodoPagoResponse(MetodoPago metodoPago) {
        return MetodoPagoResponse.builder()
                .id(metodoPago.getId())
                .tipo(metodoPago.getTipo())
                .proveedor(metodoPago.getProveedor())
                .build();
    }
}
