package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional; // Import Transactional
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.AgregarItemCarritoRequest;
import tpo.dto.response.CarritoResponse;
import tpo.dto.response.ItemCarritoResponse;
import tpo.entity.Carrito;
import tpo.entity.ItemCarrito;
import tpo.entity.Producto;
import tpo.entity.Usuario;
import tpo.repositories.interfaces.ICarritoRepositorio;
import tpo.repositories.interfaces.IItemCarritoRepositorio;
import tpo.repositories.interfaces.IProductoRepositorio;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import tpo.services.interfaces.ICarritoServicio;
import tpo.helper.CalcularPrecio;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CarritoServicio implements ICarritoServicio {

    private final ICarritoRepositorio carritoRepo;
    private final IItemCarritoRepositorio itemCarritoRepo;
    private final IProductoRepositorio productoRepo;
    private final IUsuarioRepositorio usuarioRepo;
    private final CalcularPrecio calcularPrecio;

    // --- Método auxiliar para obtener el usuario autenticado ---
    private Usuario getUsuarioAutenticado() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario autenticado no encontrado."));
    }

    @Override
    // @Transactional(readOnly = true)
    @Transactional // Dejar solo @Transactional permite escrituras
    public CarritoResponse obtenerCarrito() {
        Usuario usuario = getUsuarioAutenticado();

        // findByUsuarioIdWithItems ahora se ejecuta en una transacción de escritura si necesita crear el carrito
        Carrito carrito = carritoRepo.findByUsuarioIdWithItems(usuario.getId())
                .orElseGet(() -> crearCarritoVacio(usuario.getId())); // crearCarritoVacio ahora puede guardar

        List<ItemCarritoResponse> itemsResponse = carrito.getItems() != null
                ? carrito.getItems().stream()
                .map(this::toItemResponse)
                .toList()
                : new ArrayList<>();

        BigDecimal total = itemsResponse.stream()
                .map(ItemCarritoResponse::subtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Integer totalItems = itemsResponse.stream()
                .mapToInt(ItemCarritoResponse::cantidad)
                .sum();

        return CarritoResponse.builder()
                .id(carrito.getId())
                .items(itemsResponse)
                .total(total)
                .totalItems(totalItems)
                .build();
    }

    @Override
    @Transactional // Ya permitía escrituras
    public void agregarItem(AgregarItemCarritoRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        // Verificar que el producto existe
        Producto producto = productoRepo.findById(request.idProducto())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));

        // Obtener o crear carrito (ahora obtenerCarrito puede crear si es necesario)
        Carrito carrito = carritoRepo.findByUsuarioId(usuario.getId())
                .orElseGet(() -> crearCarritoVacio(usuario.getId())); // findByUsuarioId simple es suficiente aquí si crearCarritoVacio es transaccional


        // Verificar si el item ya existe en el carrito
        Optional<ItemCarrito> itemExistente = itemCarritoRepo
                .findByCarritoIdAndProductoId(carrito.getId(), request.idProducto());

        if (itemExistente.isPresent()) {
            // Actualizar cantidad
            ItemCarrito item = itemExistente.get();
            item.setCantidad(item.getCantidad() + request.cantidad());
            itemCarritoRepo.save(item);
        } else {
            // Crear nuevo item
            ItemCarrito nuevoItem = ItemCarrito.builder()
                    .carrito(carrito)
                    .producto(producto)
                    .cantidad(request.cantidad())
                    .build();
            itemCarritoRepo.save(nuevoItem);
        }
    }

    @Override
    @Transactional // Ya permitía escrituras
    public void eliminarItem(Long idProducto) {
        Usuario usuario = getUsuarioAutenticado();

        Carrito carrito = carritoRepo.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Carrito no encontrado"));

        // Verificar que el item existe en el carrito
        ItemCarrito item = itemCarritoRepo.findByCarritoIdAndProductoId(carrito.getId(), idProducto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item no encontrado en el carrito"));

        itemCarritoRepo.delete(item);
    }

    // Este método necesita poder escribir, @Transactional sin readOnly lo permite.
    @Transactional
    protected Carrito crearCarritoVacio(Long usuarioId) {
        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        Carrito carrito = Carrito.builder()
                .usuario(usuario)
                .items(new ArrayList<>()) // Inicializar lista de items
                .build();

        // Guardar el carrito vacío. Esto requiere una transacción de escritura.
        return carritoRepo.save(carrito);
    }


    private ItemCarritoResponse toItemResponse(ItemCarrito item) {
        // Asegurarse de que producto no sea nulo antes de acceder a sus propiedades
        Producto producto = item.getProducto();
        if (producto == null) {
            return ItemCarritoResponse.builder()
                    .idProducto(null)
                    .nombreProducto("Producto no disponible")
                    .precio(BigDecimal.ZERO)
                    .precioFinal(BigDecimal.ZERO)
                    .cantidad(item.getCantidad() != null ? item.getCantidad() : 0)
                    .subtotal(BigDecimal.ZERO)
                    .descuentoNombre(null)
                    .build();
        }

        // Calcular precio con descuento
        var precioCalc = calcularPrecio.calcularPrecioProducto(producto);
        BigDecimal precioOriginal = producto.getPrecio() != null ? producto.getPrecio() : BigDecimal.ZERO;
        BigDecimal precioFinal = precioCalc.final_();
        String descuentoNombre = precioCalc.aplicado() != null ? precioCalc.aplicado().getNombre() : null;
        
        // Calcular subtotal con el precio final (con descuento)
        Integer cantidad = item.getCantidad() != null ? item.getCantidad() : 0;
        BigDecimal subtotal = precioFinal.multiply(BigDecimal.valueOf(cantidad));

        return ItemCarritoResponse.builder()
                .idProducto(producto.getId())
                .nombreProducto(producto.getNombre())
                .precio(precioOriginal)
                .precioFinal(precioFinal)
                .cantidad(cantidad)
                .subtotal(subtotal)
                .descuentoNombre(descuentoNombre)
                .build();
    }
}

