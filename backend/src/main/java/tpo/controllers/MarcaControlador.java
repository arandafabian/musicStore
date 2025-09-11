package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.dto.response.MarcaResponse;
import tpo.services.interfaces.IMarcaServicio;

@RestController
@RequestMapping(path = "/api/marcas", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class MarcaControlador {

    private final IMarcaServicio servicio;

    @GetMapping
    public Page<MarcaResponse> listar(Pageable pageable) {
        return servicio.listar(pageable);
    }
}
