package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.ActualizarProductoRequest;
import tpo.dto.request.CrearProductoRequest;
import tpo.dto.request.ProductoFiltro;
import tpo.dto.response.InstrumentoResponse;
import tpo.entity.Categoria;
import tpo.entity.Instrumento;
import tpo.entity.Marca;
import tpo.repositories.interfaces.ICategoriaRepositorio;
import tpo.repositories.interfaces.IInstrumentoRepositorio;
import tpo.repositories.interfaces.IMarcaRepositorio;
import tpo.services.interfaces.IInstrumentoServicio;

import static org.springframework.http.HttpStatus.*;
import static tpo.helper.InstrumentoEspecificaciones.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InstrumentoServicio implements IInstrumentoServicio {

    private final IInstrumentoRepositorio instrumentoRepo;
    private final ICategoriaRepositorio categoriaRepo;
    private final IMarcaRepositorio marcaRepo;

    @Override
    public Page<InstrumentoResponse> listar(ProductoFiltro f, Pageable pageable) {
        Specification<Instrumento> spec = Specification
                .where(stockMayorQue(0)) // catálogo público: sólo stock > 0
                .and(qLike(f == null ? null : f.q()))
                .and(categoriaEq(f == null ? null : f.categoria()))
                .and(marcaEq(f == null ? null : f.marca()))
                .and(precioMin(f == null ? null : f.min()))
                .and(precioMax(f == null ? null : f.max()));

        return instrumentoRepo.findAll(spec, pageable).map(this::toResponse);
    }

    @Override
    public InstrumentoResponse detalle(Long id) {
        var inst = instrumentoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Producto no encontrado"));
        return toResponse(inst);
    }

    @Override
    @Transactional
    public InstrumentoResponse crear(CrearProductoRequest r) {
        validarCrear(r);

        Categoria categoria = categoriaRepo.findById(r.categoriaId())
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Categoría inexistente"));
        Marca marca = marcaRepo.findById(r.marcaId())
                .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Marca inexistente"));

        Instrumento nuevo = Instrumento.builder()
                .nombre(r.nombre())
                .descripcion(r.descripcion())
                .precio(r.precio())
                .stock(r.stock())
                .build();

        nuevo.setCategoria(categoria);
        nuevo.setMarca(marca);

        var guardado = instrumentoRepo.save(nuevo);
        return toResponse(guardado);
    }

    @Override
    @Transactional
    public InstrumentoResponse actualizar(Long id, ActualizarProductoRequest r, boolean parcial) {
        var inst = instrumentoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Producto no encontrado"));

        if (!parcial) {
            if (r.nombre() == null || r.precio() == null || r.stock() == null
                    || r.categoriaId() == null || r.marcaId() == null) {
                throw new ResponseStatusException(BAD_REQUEST, "Faltan campos obligatorios para PUT");
            }
        }

        if (!parcial || r.nombre() != null) inst.setNombre(r.nombre());
        if (!parcial || r.descripcion() != null) inst.setDescripcion(r.descripcion());
        if (!parcial || r.precio() != null) inst.setPrecio(r.precio());
        if (!parcial || r.stock() != null) inst.setStock(r.stock());

        if (!parcial || r.categoriaId() != null) {
            var categoria = categoriaRepo.findById(r.categoriaId())
                    .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Categoría inexistente"));
            inst.setCategoria(categoria);
        }
        if (!parcial || r.marcaId() != null) {
            var marca = marcaRepo.findById(r.marcaId())
                    .orElseThrow(() -> new ResponseStatusException(BAD_REQUEST, "Marca inexistente"));
            inst.setMarca(marca);
        }

        validarEntidad(inst);
        var guardado = instrumentoRepo.save(inst);
        return toResponse(guardado);
    }

    @Override
    @Transactional
    public void eliminar(Long id) {
        if (!instrumentoRepo.existsById(id)) {
            throw new ResponseStatusException(NOT_FOUND, "Producto no encontrado");
        }
        instrumentoRepo.deleteById(id);
    }

    private void validarCrear(CrearProductoRequest r) {
        if (r.precio() != null && r.precio().signum() < 0)
            throw new ResponseStatusException(BAD_REQUEST, "El precio no puede ser negativo");
        if (r.stock() != null && r.stock() < 0)
            throw new ResponseStatusException(BAD_REQUEST, "El stock no puede ser negativo");
    }

    private void validarEntidad(Instrumento i) {
        if (i.getPrecio() != null && i.getPrecio().signum() < 0)
            throw new ResponseStatusException(BAD_REQUEST, "El precio no puede ser negativo");
        if (i.getStock() != null && i.getStock() < 0)
            throw new ResponseStatusException(BAD_REQUEST, "El stock no puede ser negativo");
    }

    private InstrumentoResponse toResponse(Instrumento i) {
        Long catId = i.getCategoria() != null ? i.getCategoria().getId() : null;
        String catNombre = i.getCategoria() != null ? i.getCategoria().getNombre() : null;
        Long marcaId = i.getMarca() != null ? i.getMarca().getId() : null;
        String marcaNombre = i.getMarca() != null ? i.getMarca().getNombre() : null;

        return new InstrumentoResponse(
                i.getId(),
                i.getNombre(),
                i.getDescripcion(),
                i.getPrecio(),
                i.getStock(),
                catId, catNombre,
                marcaId, marcaNombre
        );
    }
}
