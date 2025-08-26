package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.ProductoFiltro;
import tpo.dto.response.InstrumentoResponse;
import tpo.services.interfaces.IInstrumentoServicio;

import java.math.BigDecimal;

@RestController
@RequestMapping(path = "/api/productos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
@Validated
public class ProductoControlador {

    private final IInstrumentoServicio servicio;

    @GetMapping
    public Page<InstrumentoResponse> obtenerProductos(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoria,
            @RequestParam(required = false) Long marca,
            @RequestParam(required = false) BigDecimal min,
            @RequestParam(required = false) BigDecimal max,
            @PageableDefault(size = 12, sort = "nombre") Pageable pageable
    ) {
        var filtro = new ProductoFiltro(q, categoria, marca, min, max);
        return servicio.listar(filtro, pageable);
    }

    @GetMapping("/{id}")
    public InstrumentoResponse detalle(@PathVariable Long id) {
        return servicio.detalle(id);
    }
}
