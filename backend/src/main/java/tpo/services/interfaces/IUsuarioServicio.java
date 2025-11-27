package tpo.services.interfaces;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.ActualizarPerfilRequest;
import tpo.dto.request.CambiarContrasenaRequest;
import tpo.dto.request.CambiarRolRequest;
import tpo.dto.request.DireccionEnvioRequest;
import tpo.dto.request.MetodoPagoRequest;
import tpo.dto.response.DireccionEnvioResponse;
import tpo.dto.response.MetodoPagoResponse;
import tpo.dto.response.UsuarioResponse;

import java.util.List;

public interface IUsuarioServicio {

    UsuarioResponse obtenerPerfil();
    UsuarioResponse actualizarPerfil(ActualizarPerfilRequest request);
    void cambiarContrasena(CambiarContrasenaRequest request);
    List<DireccionEnvioResponse> obtenerDirecciones();
    DireccionEnvioResponse agregarDireccion(DireccionEnvioRequest request);
    DireccionEnvioResponse actualizarDireccion(Long id, DireccionEnvioRequest request);
    void eliminarDireccion(Long id);
    List<MetodoPagoResponse> obtenerMetodosPago();
    MetodoPagoResponse agregarMetodoPago(MetodoPagoRequest request);
    MetodoPagoResponse actualizarMetodoPago(Long id, MetodoPagoRequest request);
    void eliminarMetodoPago(Long id);
    Page<UsuarioResponse> listarUsuarios(Pageable pageable);
    void cambiarRol(Long usuarioId, CambiarRolRequest request);
    List<String> obtenerRolesDisponibles();
}
