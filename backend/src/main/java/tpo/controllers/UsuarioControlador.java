package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tpo.dto.request.ActualizarPerfilRequest;
import tpo.dto.request.CambiarContrasenaRequest;
import tpo.dto.request.DireccionEnvioRequest;
import tpo.dto.request.MetodoPagoRequest;
import tpo.dto.response.DireccionEnvioResponse;
import tpo.dto.response.MetodoPagoResponse;
import tpo.dto.response.UsuarioResponse;
import tpo.services.interfaces.IUsuarioServicio;

import java.util.List;

@RestController
@RequestMapping(path = "/api/usuarios", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class UsuarioControlador {

    private final IUsuarioServicio servicio;

    @GetMapping("/perfil")
    public UsuarioResponse obtenerPerfil() {
        return servicio.obtenerPerfil();
    }

    @PutMapping("/perfil")
    public UsuarioResponse actualizarPerfil(@RequestBody @Valid ActualizarPerfilRequest request) {
        return servicio.actualizarPerfil(request);
    }

    @PutMapping("/perfil/cambiar-contrasena")
    public ResponseEntity<Void> cambiarContrasena(@RequestBody @Valid CambiarContrasenaRequest request) {
        servicio.cambiarContrasena(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/direcciones")
    public List<DireccionEnvioResponse> obtenerDirecciones() {
        return servicio.obtenerDirecciones();
    }

    @PostMapping("/direcciones")
    @ResponseStatus(HttpStatus.CREATED)
    public DireccionEnvioResponse agregarDireccion(@RequestBody @Valid DireccionEnvioRequest request) {
        return servicio.agregarDireccion(request);
    }

    @PutMapping("/direcciones/{id}")
    public DireccionEnvioResponse actualizarDireccion(@PathVariable Long id, @RequestBody @Valid DireccionEnvioRequest request) {
        return servicio.actualizarDireccion(id, request);
    }

    @DeleteMapping("/direcciones/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarDireccion(@PathVariable Long id) {
        servicio.eliminarDireccion(id);
    }

    @GetMapping("/metodos-pago")
    public List<MetodoPagoResponse> obtenerMetodosPago() {
        return servicio.obtenerMetodosPago();
    }

    @PostMapping("/metodos-pago")
    @ResponseStatus(HttpStatus.CREATED)
    public MetodoPagoResponse agregarMetodoPago(@RequestBody @Valid MetodoPagoRequest request) {
        return servicio.agregarMetodoPago(request);
    }

    @PutMapping("/metodos-pago/{id}")
    public MetodoPagoResponse actualizarMetodoPago(@PathVariable Long id, @RequestBody @Valid MetodoPagoRequest request) {
        return servicio.actualizarMetodoPago(id, request);
    }

    @DeleteMapping("/metodos-pago/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminarMetodoPago(@PathVariable Long id) {
        servicio.eliminarMetodoPago(id);
    }
}
