package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tpo.dto.response.UsuarioResponse;
import tpo.services.interfaces.IUsuarioServicio;

@RestController
@RequestMapping(path = "/api/admin/usuarios", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class UsuarioAdminControlador {

    private final IUsuarioServicio servicio;

    /**
     * Endpoint para que un ADMIN liste todos los usuarios con paginación.
     */
    @GetMapping
    public Page<UsuarioResponse> listarUsuarios(@PageableDefault(size = 20, sort = "apellido") Pageable pageable) {
        return servicio.listarUsuarios(pageable);
    }
}
