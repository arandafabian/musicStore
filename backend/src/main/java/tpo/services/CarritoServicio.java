package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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

    // --- Método auxiliar para obtener el usuario autenticado ---
    private Usuario getUsuarioAutenticado() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario autenticado no encontrado."));
    }

    @Override
    @Transactional(readOnly = true)
    public CarritoResponse obtenerCarrito() {
        Usuario usuario = getUsuarioAutenticado();
        
        Carrito carrito = carritoRepo.findByUsuarioIdWithItems(usuario.getId())
                .orElseGet(() -> crearCarritoVacio(usuario.getId()));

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
    @Transactional
    public void agregarItem(AgregarItemCarritoRequest request) {
        Usuario usuario = getUsuarioAutenticado();
        
        // Verificar que el producto existe
        Producto producto = productoRepo.findById(request.idProducto())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));

        // Obtener o crear carrito
        Carrito carrito = carritoRepo.findByUsuarioId(usuario.getId())
                .orElseGet(() -> crearCarritoVacio(usuario.getId()));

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
    @Transactional
    public void eliminarItem(Long idProducto) {
        Usuario usuario = getUsuarioAutenticado();
        
        Carrito carrito = carritoRepo.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Carrito no encontrado"));

        // Verificar que el item existe en el carrito
        ItemCarrito item = itemCarritoRepo.findByCarritoIdAndProductoId(carrito.getId(), idProducto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item no encontrado en el carrito"));

        itemCarritoRepo.delete(item);
    }

    private Carrito crearCarritoVacio(Long usuarioId) {
        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        Carrito carrito = Carrito.builder()
                .usuario(usuario)
                .build();

        return carritoRepo.save(carrito);
    }

    private ItemCarritoResponse toItemResponse(ItemCarrito item) {
        BigDecimal subtotal = item.getProducto().getPrecio()
                .multiply(BigDecimal.valueOf(item.getCantidad()));

        return ItemCarritoResponse.builder()
                .idProducto(item.getProducto().getId())
                .nombreProducto(item.getProducto().getNombre())
                .precio(item.getProducto().getPrecio())
                .cantidad(item.getCantidad())
                .subtotal(subtotal)
                .build();
    }
}
