package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.CategoriaRequest;
import tpo.dto.response.CategoriaResponse;
import tpo.services.interfaces.ICategoriaServicio;

@RestController
@RequestMapping(path = "/api/categorias", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class CategoriaControlador {

    private final ICategoriaServicio servicio;

    @GetMapping
    public Page<CategoriaResponse> listar(Pageable pageable) {
        return servicio.listar(pageable);
    }

    @GetMapping("/{id}")
    public CategoriaResponse detalle(@PathVariable Long id) {
        return servicio.detalle(id);
    }
}
