package tpo.controllers;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tpo.dto.request.CambiarRolRequest;
import tpo.dto.response.UsuarioResponse;
import tpo.services.interfaces.IUsuarioServicio;

import java.util.List;

@RestController
@RequestMapping(path = "/api/admin/usuarios", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class UsuarioAdminControlador {

    private final IUsuarioServicio servicio;

    @GetMapping
    public Page<UsuarioResponse> listarUsuarios(@PageableDefault(size = 20, sort = "apellido") Pageable pageable) {
        return servicio.listarUsuarios(pageable);
    }

    @PutMapping("/{id}/rol")
    @ResponseStatus(HttpStatus.NO_CONTENT) // Devuelve 204 No Content si tiene éxito
    public void cambiarRol(@PathVariable("id") Long usuarioId, @RequestBody @Valid CambiarRolRequest request) {
        servicio.cambiarRol(usuarioId, request);
    }

    @GetMapping("/roles")
    public List<String> obtenerRolesDisponibles() {
        return servicio.obtenerRolesDisponibles();
    }
}
