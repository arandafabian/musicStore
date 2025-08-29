package tpo.services.interfaces;

import tpo.dto.request.ActualizarPerfilRequest;
import tpo.dto.request.CambiarContrasenaRequest;
import tpo.dto.request.DireccionEnvioRequest;
import tpo.dto.response.DireccionEnvioResponse;
import tpo.dto.response.UsuarioResponse;

import java.util.List;

public interface IUsuarioServicio {

    // --- Métodos existentes ---
    UsuarioResponse obtenerPerfil();

    // --- Nuevos métodos ---
    UsuarioResponse actualizarPerfil(ActualizarPerfilRequest request);

    void cambiarContrasena(CambiarContrasenaRequest request);

    List<DireccionEnvioResponse> obtenerDirecciones();

    DireccionEnvioResponse agregarDireccion(DireccionEnvioRequest request);
}
