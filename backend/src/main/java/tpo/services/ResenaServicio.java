package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import tpo.dto.request.CrearResenaRequest;
import tpo.dto.response.ResenaResponse;
import tpo.entity.Producto;
import tpo.entity.Resena;
import tpo.entity.Usuario;
import tpo.repositories.interfaces.IProductoRepositorio;
import tpo.repositories.interfaces.IResenaRepositorio;
import tpo.repositories.interfaces.IUsuarioRepositorio;
import tpo.services.interfaces.IResenaServicio;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ResenaServicio implements IResenaServicio {

    private final IResenaRepositorio resenaRepo;
    private final IProductoRepositorio productoRepo;
    private final IUsuarioRepositorio usuarioRepo;

    @Override
    public List<ResenaResponse> obtenerResenasPorProducto(Long productoId) {
        
        List<Resena> resenas = resenaRepo.findByProductoId(productoId);
        
        return resenas.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
    
    @Override
    @Transactional
    public ResenaResponse crearResena(CrearResenaRequest request, String userEmail) throws Exception {
        Usuario usuario = getUsuarioAutenticado();
        
        Producto producto = productoRepo.findById(request.idProducto())
                .orElseThrow(() -> new Exception("Producto no encontrado"));
        
        Resena resena = Resena.builder()
                .calificacion(request.calificacion())
                .comentario(request.comentario())
                .fecha(LocalDateTime.now())
                .producto(producto)
                .usuario(usuario)
                .build();
        
        Resena saved = resenaRepo.save(resena);
        return toResponse(saved);
    }

    private Usuario getUsuarioAutenticado() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        return usuarioRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario autenticado no encontrado."));
    }
    
    // Método auxiliar para convertir una entidad Resena a un DTO ResenaResponse
    private ResenaResponse toResponse(Resena resena) {
        return new ResenaResponse(
                resena.getId(),
                resena.getCalificacion(),
                resena.getComentario(),
                resena.getFecha(),
                resena.getUsuario().getNombre() + " " + resena.getUsuario().getApellido()
        );
    }
}