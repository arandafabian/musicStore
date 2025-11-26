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
import java.util.*;
import java.util.stream.Collectors;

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
    private final IProductoRepositorio productoRepo;

    @Override
    @Transactional
    public PedidoResponse crearPedido(CrearPedidoRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        // 1) Carga/validación de dirección y pago
        DireccionEnvio direccion = loadDireccionDeUsuario(request.idDireccionEnvio(), usuario);
        MetodoPago metodoPago = loadMetodoPagoDeUsuario(request.idMetodoPago(), usuario);

        // 2) Carrito con ítems
        Carrito carrito = loadCarritoConItems(usuario);
        validarCarritoNoVacio(carrito);

        // 3) Cantidades por producto (por si hay líneas repetidas)
        Map<Long, Integer> cantidadesPorProducto = agruparCantidades(carrito);

        // 4) Lock + validación de stock
        Map<Long, Producto> productosPorId = lockYValidarProductos(cantidadesPorProducto);

        // 5) Calcular total con precios de DB
        BigDecimal total = calcularTotal(carrito, productosPorId);

        // 6) Crear pedido
        Pedido pedido = crearYGuardarPedido(usuario, direccion, metodoPago, total);

        // 7) Descontar stock + armar detalles
        List<DetallePedido> detalles = crearDetallesYDescontarStock(pedido, carrito, productosPorId);

        // 8) Persistir stock y detalles (forzar flush para asegurar que se guarde el stock)
        productoRepo.saveAllAndFlush(new ArrayList<>(productosPorId.values()));
        detallePedidoRepo.saveAll(detalles);
        pedido.setDetalles(detalles);

        // 9) Limpiar carrito
        limpiarCarrito(carrito);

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

    private Usuario getUsuarioAutenticado() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario autenticado no encontrado."));
    }

    private DireccionEnvio loadDireccionDeUsuario(Long idDireccion, Usuario usuario) {
        return direccionEnvioRepo.findByIdAndUsuarioId(idDireccion, usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        String.format("Dirección de envío con ID %d no encontrada para el usuario %d (%s)",
                                idDireccion, usuario.getId(), usuario.getEmail())));
    }

    private MetodoPago loadMetodoPagoDeUsuario(Long idMetodo, Usuario usuario) {
        return metodoPagoRepo.findByIdAndUsuarioId(idMetodo, usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        String.format("Método de pago con ID %d no encontrado para el usuario %d (%s)",
                                idMetodo, usuario.getId(), usuario.getEmail())));
    }

    private Carrito loadCarritoConItems(Usuario usuario) {
        return carritoRepo.findByUsuarioIdWithItems(usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Carrito no encontrado"));
    }

    private void validarCarritoNoVacio(Carrito carrito) {
        if (carrito.getItems() == null || carrito.getItems().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El carrito está vacío");
        }
    }

    private Map<Long, Integer> agruparCantidades(Carrito carrito) {
        Map<Long, Integer> map = new HashMap<>();
        for (ItemCarrito it : carrito.getItems()) {
            Long prodId = it.getProducto().getId();
            map.merge(prodId, it.getCantidad(), Integer::sum);
        }
        return map;
    }

    /** Bloquea filas de productos y valida stock. Devuelve mapa id->Producto gestionado. */
    private Map<Long, Producto> lockYValidarProductos(Map<Long, Integer> cantPorProducto) {
        if (cantPorProducto.isEmpty()) return Collections.emptyMap();

        List<Long> ids = new ArrayList<>(cantPorProducto.keySet());
        
        // Usar findAllById que es el método estándar de JpaRepository
        List<Producto> productos = productoRepo.findAllById(ids);

        Map<Long, Producto> porId = productos.stream()
                .collect(Collectors.toMap(Producto::getId, p -> p));

        for (Map.Entry<Long, Integer> e : cantPorProducto.entrySet()) {
            Long prodId = e.getKey();
            int qty = e.getValue();

            Producto p = porId.get(prodId);
            if (p == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Producto " + prodId + " no disponible");
            }
            Integer stock = p.getStock();
            if (stock == null || stock < qty) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        String.format("Stock insuficiente de '%s'. Disponible: %d, solicitado: %d",
                                p.getNombre(), stock == null ? 0 : stock, qty));
            }
        }
        return porId;
    }

    private BigDecimal calcularTotal(Carrito carrito, Map<Long, Producto> productosPorId) {
        BigDecimal total = BigDecimal.ZERO;
        for (ItemCarrito item : carrito.getItems()) {
            Producto p = productosPorId.get(item.getProducto().getId());
            BigDecimal sub = p.getPrecio().multiply(BigDecimal.valueOf(item.getCantidad()));
            total = total.add(sub);
        }
        return total;
    }

    private Pedido crearYGuardarPedido(Usuario usuario, DireccionEnvio direccion, MetodoPago metodoPago, BigDecimal total) {
        Pedido pedido = Pedido.builder()
                .usuario(usuario)
                .fecha(LocalDateTime.now())
                .total(total)
                .estado("PENDIENTE")
                .direccionEnvio(direccion)
                .metodoPago(metodoPago)
                .detalles(new ArrayList<>())
                .build();
        return pedidoRepo.save(pedido);
    }

    private List<DetallePedido> crearDetallesYDescontarStock(Pedido pedido,
                                                             Carrito carrito,
                                                             Map<Long, Producto> productosPorId) {
        List<DetallePedido> detalles = new ArrayList<>();
        for (ItemCarrito item : carrito.getItems()) {
            Producto p = productosPorId.get(item.getProducto().getId());

            // Descuento de inventario - CRÍTICO: restar antes de guardar
            Integer stockActual = p.getStock();
            Integer stockNuevo = stockActual - item.getCantidad();
            p.setStock(stockNuevo);
            
            // Log para debug (opcional, comentar en producción)
            System.out.println(String.format("Producto ID=%d: Stock %d -> %d (vendidos: %d)", 
                p.getId(), stockActual, stockNuevo, item.getCantidad()));

            BigDecimal precioUnit = p.getPrecio();
            BigDecimal subtotal = precioUnit.multiply(BigDecimal.valueOf(item.getCantidad()));

            DetallePedido det = DetallePedido.builder()
                    .pedido(pedido)
                    .producto(p) // importante: la entidad gestionada/lockeada
                    .cantidad(item.getCantidad())
                    .precioUnitario(precioUnit)
                    .subtotal(subtotal)
                    .build();

            detalles.add(det);
        }
        return detalles;
    }

    private void limpiarCarrito(Carrito carrito) {
        carrito.getItems().clear();
        carritoRepo.save(carrito);
    }

}
