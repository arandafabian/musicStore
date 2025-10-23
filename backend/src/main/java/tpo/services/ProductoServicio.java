package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.ActualizarProductoRequest;
import tpo.dto.request.CrearProductoRequest;
import tpo.dto.request.ProductoFiltro;
import tpo.dto.response.ProductoResponse;
import tpo.entity.Categoria;
import tpo.entity.Marca;
import tpo.entity.Producto;
import tpo.entity.Usuario;
import tpo.helper.CalcularPrecio;
import tpo.repositories.interfaces.ICategoriaRepositorio;
import tpo.repositories.interfaces.IMarcaRepositorio;
import tpo.repositories.interfaces.IProductoRepositorio;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import tpo.services.interfaces.IProductoServicio;

import static org.springframework.http.HttpStatus.*;
import static tpo.helper.ProductoEspecificaciones.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductoServicio implements IProductoServicio {

    private final IProductoRepositorio productoRepo;
    private final ICategoriaRepositorio categoriaRepo;
    private final IMarcaRepositorio marcaRepo;
    private final IUsuarioRepositorio usuarioRepo;
    private final CalcularPrecio calcularPrecio;

    @Override
    public Page<ProductoResponse> listar(ProductoFiltro f, Pageable pageable) {
        Specification<Producto> spec = Specification
                .where(stockMayorQue(0))
                .and(qLike(f == null ? null : f.q()))
                .and(categoriaEq(f == null ? null : f.categoria()))
                .and(marcaEq(f == null ? null : f.marca()))
                .and(precioMin(f == null ? null : f.min()))
                .and(precioMax(f == null ? null : f.max()));

        return productoRepo.findAll(spec, pageable).map(this::toResponse);
    }

    @Override
    public ProductoResponse detalle(Long id) {
        var producto = productoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Producto no encontrado"));
        return toResponse(producto);
    }

    @Override
    @Transactional
    public ProductoResponse crear(CrearProductoRequest r) {
        
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        
        Usuario vendedor = usuarioRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Vendedor no autenticado"));

        Categoria categoria = categoriaRepo.findById(r.categoriaId())
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Categoría inexistente"));
        Marca marca = marcaRepo.findById(r.marcaId())
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Marca inexistente"));

    Producto nuevo = Producto.builder()
        .nombre(r.nombre())
        .descripcion(r.descripcion())
        .precio(r.precio())
        .stock(r.stock())
        .categoria(categoria)
        .marca(marca)
        .usuario(vendedor)
        .imagen(r.imagen() != null && r.imagen().length > 0 ? r.imagen() : null)
        .build();

        var guardado = productoRepo.save(nuevo);
        return toResponse(guardado);
    }

    @Override
    @Transactional
    public ProductoResponse actualizar(Long id, ActualizarProductoRequest r, boolean parcial) {
        var producto = productoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Producto no encontrado"));

    if (r.nombre() != null) producto.setNombre(r.nombre());
    if (r.descripcion() != null) producto.setDescripcion(r.descripcion());
    if (r.precio() != null) producto.setPrecio(r.precio());
    if (r.stock() != null) producto.setStock(r.stock());
    if (r.imagen() != null && r.imagen().length > 0) producto.setImagen(r.imagen());
        
        if (r.categoriaId() != null) {
            var categoria = categoriaRepo.findById(r.categoriaId())
                    .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Categoría inexistente"));
            producto.setCategoria(categoria);
        }
        if (r.marcaId() != null) {
            var marca = marcaRepo.findById(r.marcaId())
                    .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Marca inexistente"));
            producto.setMarca(marca);
        }

        var guardado = productoRepo.save(producto);
        return toResponse(guardado);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if (!productoRepo.existsById(id)) {
            throw new ResponseStatusException(NOT_FOUND, "Producto no encontrado");
        }
        productoRepo.deleteById(id);
    }

    private ProductoResponse toResponse(Producto p) {
        String imagenBase64 = null;
        if (p.getImagen() != null) {
            imagenBase64 = java.util.Base64.getEncoder().encodeToString(p.getImagen());
        }

        var precioCalc = calcularPrecio.calcularPrecioProducto(p);
        var precioFinal = precioCalc.final_();
        var descuentoNombre = precioCalc.aplicado() != null ? precioCalc.aplicado().getNombre() : null;

        return new ProductoResponse(
                p.getId(),
                p.getNombre(),
                p.getDescripcion(),
                p.getPrecio(),
                p.getStock(),
                p.getCategoria().getId(), p.getCategoria().getNombre(),
                p.getMarca().getId(), p.getMarca().getNombre(),
                imagenBase64,
                precioFinal,
                descuentoNombre
        );
    }

}
