package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tpo.dto.response.DescuentoResponse;
import tpo.entity.Descuento;
import tpo.services.interfaces.IDescuentoServicio;

import java.util.List;

@RestController
@RequestMapping(path = "/api/descuentos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class DescuentosControlador {

    private final IDescuentoServicio servicio;

    @GetMapping
    public List<DescuentoResponse> listar() {
        return servicio.listar();
    }
}
