package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.ActualizarPerfilRequest;
import tpo.dto.request.CambiarContrasenaRequest;
import tpo.dto.request.CambiarRolRequest;
import tpo.dto.request.DireccionEnvioRequest;
import tpo.dto.response.DireccionEnvioResponse;
import tpo.dto.response.UsuarioResponse;

import java.util.List;

public interface IUsuarioServicio {

    UsuarioResponse obtenerPerfil();
    UsuarioResponse actualizarPerfil(ActualizarPerfilRequest request);
    void cambiarContrasena(CambiarContrasenaRequest request);
    List<DireccionEnvioResponse> obtenerDirecciones();
    DireccionEnvioResponse agregarDireccion(DireccionEnvioRequest request);
    Page<UsuarioResponse> listarUsuarios(Pageable pageable);
    void cambiarRol(Long usuarioId, CambiarRolRequest request);
}
