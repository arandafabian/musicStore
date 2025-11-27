package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import tpo.dto.request.ActualizarPerfilRequest;
import tpo.dto.request.CambiarContrasenaRequest;
import tpo.dto.request.DireccionEnvioRequest;
import tpo.dto.request.CambiarRolRequest;
import tpo.dto.request.MetodoPagoRequest;
import tpo.dto.response.DireccionEnvioResponse;
import tpo.dto.response.MetodoPagoResponse;
import tpo.dto.response.UsuarioResponse;
import tpo.entity.DireccionEnvio;
import tpo.entity.MetodoPago;
import tpo.entity.Usuario;
import tpo.entity.Rol;
import tpo.exceptions.DuplicateEmailException;
import tpo.repositories.interfaces.IDireccionEnvioRepositorio;
import tpo.repositories.interfaces.IMetodoPagoRepositorio;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import tpo.repositories.interfaces.IRolRepositorio;
import tpo.services.interfaces.IUsuarioServicio;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UsuarioServicio implements IUsuarioServicio {

    private final IUsuarioRepositorio usuarioRepo;
    private final IDireccionEnvioRepositorio direccionRepo;
    private final IMetodoPagoRepositorio metodoPagoRepo;
    private final PasswordEncoder passwordEncoder;
    private final IRolRepositorio rolRepo;

    // --- Método auxiliar para obtener el usuario autenticado ---
    private Usuario getUsuarioAutenticado() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepo.findByEmail(userEmail)
                .orElseThrow(
                        () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario autenticado no encontrado."));
    }

    // --- Mapeo de Entidad a DTO ---
    private DireccionEnvioResponse toDireccionResponse(DireccionEnvio direccion) {
        return new DireccionEnvioResponse(
                direccion.getId(),
                direccion.getCalle(),
                direccion.getNumero(),
                direccion.getCiudad(),
                direccion.getCp());
    }

    private MetodoPagoResponse toMetodoPagoResponse(MetodoPago metodoPago) {
        return MetodoPagoResponse.builder()
                .id(metodoPago.getId())
                .tipo(metodoPago.getTipo())
                .proveedor(metodoPago.getProveedor())
                .titular(metodoPago.getTitular())
                .dni(metodoPago.getDni())
                .numero(metodoPago.getNumero())
                .vencimiento(metodoPago.getVencimiento())
                .build();
    }

    @Override
    public UsuarioResponse obtenerPerfil() {
        Usuario usuario = getUsuarioAutenticado();
        return toResponse(usuario);
    }

    @Override
    @Transactional
    public UsuarioResponse actualizarPerfil(ActualizarPerfilRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        // --- LÓGICA CORREGIDA ---
        // Solo actualizamos los campos si se proporcionan en la petición (no son
        // nulos).

        if (request.nombre() != null && !request.nombre().isBlank()) {
            usuario.setNombre(request.nombre());
        }

        if (request.apellido() != null && !request.apellido().isBlank()) {
            usuario.setApellido(request.apellido());
        }

        if (request.email() != null && !request.email().isBlank()) {
            // Verificamos si el nuevo email ya está en uso por otro usuario.
            if (usuarioRepo.existsByEmail(request.email()) && !usuario.getEmail().equalsIgnoreCase(request.email())) {
                throw new DuplicateEmailException("El nuevo email ya está registrado por otro usuario.");
            }
            usuario.setEmail(request.email());
        }

        Usuario usuarioGuardado = usuarioRepo.save(usuario);

        return new UsuarioResponse(
                usuarioGuardado.getId(),
                usuarioGuardado.getEmail(),
                usuarioGuardado.getNombre(),
                usuarioGuardado.getApellido());
    }

    @Override
    @Transactional
    public void cambiarContrasena(CambiarContrasenaRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        // 1. Verificar que la contraseña actual es correcta
        if (!passwordEncoder.matches(request.contrasenaActual(), usuario.getContrasena())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña actual es incorrecta.");
        }

        // 2. Actualizar a la nueva contraseña
        usuario.setContrasena(passwordEncoder.encode(request.contrasenaNueva()));
        usuarioRepo.save(usuario);
    }

    @Override
    public List<DireccionEnvioResponse> obtenerDirecciones() {
        Usuario usuario = getUsuarioAutenticado();
        return direccionRepo.findByUsuarioId(usuario.getId())
                .stream()
                .map(this::toDireccionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public DireccionEnvioResponse agregarDireccion(DireccionEnvioRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        DireccionEnvio nuevaDireccion = DireccionEnvio.builder()
                .calle(request.calle())
                .numero(request.numero())
                .ciudad(request.ciudad())
                .cp(request.cp())
                .usuario(usuario)
                .build();

        DireccionEnvio guardada = direccionRepo.save(nuevaDireccion);
        return toDireccionResponse(guardada);
    }

    @Override
    @Transactional
    public DireccionEnvioResponse actualizarDireccion(Long id, DireccionEnvioRequest request) {
        Usuario usuario = getUsuarioAutenticado();
        
        DireccionEnvio direccion = direccionRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dirección no encontrada."));
        
        // Verificar que la dirección pertenece al usuario autenticado
        if (!direccion.getUsuario().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para modificar esta dirección.");
        }
        
        direccion.setCalle(request.calle());
        direccion.setNumero(request.numero());
        direccion.setCiudad(request.ciudad());
        direccion.setCp(request.cp());
        
        DireccionEnvio actualizada = direccionRepo.save(direccion);
        return toDireccionResponse(actualizada);
    }

    @Override
    @Transactional
    public void eliminarDireccion(Long id) {
        Usuario usuario = getUsuarioAutenticado();
        
        DireccionEnvio direccion = direccionRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Dirección no encontrada."));
        
        // Verificar que la dirección pertenece al usuario autenticado
        if (!direccion.getUsuario().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para eliminar esta dirección.");
        }
        
        direccionRepo.delete(direccion);
    }

    @Override
    public List<MetodoPagoResponse> obtenerMetodosPago() {
        Usuario usuario = getUsuarioAutenticado();
        return metodoPagoRepo.findByUsuarioId(usuario.getId())
                .stream()
                .map(this::toMetodoPagoResponse)
                .toList();
    }

    @Override
    @Transactional
    public MetodoPagoResponse agregarMetodoPago(MetodoPagoRequest request) {
        Usuario usuario = getUsuarioAutenticado();

        String tipo = request.tipo() == null ? "" : request.tipo().trim().toUpperCase();

        String proveedor = request.proveedor();
        if ("TRANSFERENCIA".equals(tipo) && (proveedor == null || proveedor.isBlank())) {
            proveedor = "Transferencia bancaria";  // default
        }

        MetodoPago nuevoMetodoPago = MetodoPago.builder()
                .tipo(tipo)
                .proveedor(proveedor)
                .titular(request.titular())
                .dni(request.dni())
                .numero(request.numero())
                .vencimiento(request.vencimiento())
                .cvv(request.cvv())
                .usuario(usuario)
                .build();

        MetodoPago guardado = metodoPagoRepo.save(nuevoMetodoPago);
        return toMetodoPagoResponse(guardado);
    }

    @Override
    @Transactional
    public MetodoPagoResponse actualizarMetodoPago(Long id, MetodoPagoRequest request) {
        Usuario usuario = getUsuarioAutenticado();
        
        MetodoPago metodoPago = metodoPagoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Método de pago no encontrado."));
        
        // Verificar que el método de pago pertenece al usuario autenticado
        if (!metodoPago.getUsuario().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para modificar este método de pago.");
        }
        
        String tipo = request.tipo() == null ? metodoPago.getTipo() : request.tipo().trim().toUpperCase();
        String proveedor = request.proveedor();
        if ("TRANSFERENCIA".equals(tipo) && (proveedor == null || proveedor.isBlank())) {
            proveedor = "Transferencia bancaria";
        }
        
        metodoPago.setTipo(tipo);
        metodoPago.setProveedor(proveedor);
        metodoPago.setTitular(request.titular());
        metodoPago.setDni(request.dni());
        metodoPago.setNumero(request.numero());
        metodoPago.setVencimiento(request.vencimiento());
        metodoPago.setCvv(request.cvv());
        
        MetodoPago actualizado = metodoPagoRepo.save(metodoPago);
        return toMetodoPagoResponse(actualizado);
    }

    @Override
    @Transactional
    public void eliminarMetodoPago(Long id) {
        Usuario usuario = getUsuarioAutenticado();
        
        MetodoPago metodoPago = metodoPagoRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Método de pago no encontrado."));
        
        // Verificar que el método de pago pertenece al usuario autenticado
        if (!metodoPago.getUsuario().getId().equals(usuario.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No tienes permiso para eliminar este método de pago.");
        }
        
        metodoPagoRepo.delete(metodoPago);
    }


    // Este método convierte una entidad Usuario a un DTO UsuarioResponse.
    private UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getEmail(),
                usuario.getNombre(),
                usuario.getApellido());
    }

    @Override
    public Page<UsuarioResponse> listarUsuarios(Pageable pageable) {
        // Usamos el repositorio para buscar todos los usuarios con paginación
        // y mapeamos cada entidad Usuario a un DTO UsuarioResponse.
        return usuarioRepo.findAll(pageable).map(this::toResponse);
    }

    @Override
    @Transactional
    public void cambiarRol(Long usuarioId, CambiarRolRequest request) {
        
        Usuario usuario = usuarioRepo.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado."));

        Rol nuevoRol = rolRepo.findByNombre(request.nuevoRol())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "El rol especificado no existe."));

        usuario.setRol(nuevoRol);
        usuarioRepo.save(usuario);
    }

    @Override
    public List<String> obtenerRolesDisponibles() {
        return rolRepo.findAll()
                .stream()
                .map(Rol::getNombre)
                .toList();
    }
}
