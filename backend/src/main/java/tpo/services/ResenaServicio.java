package tpo.services;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tpo.dto.response.ResenaResponse;
import tpo.entity.Resena;
import tpo.repositories.interfaces.IResenaRepositorio;
import tpo.services.interfaces.IResenaServicio;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ResenaServicio implements IResenaServicio {

    private final IResenaRepositorio resenaRepo;

    @Override
    public List<ResenaResponse> obtenerResenasPorProducto(Long productoId) {
        
        List<Resena> resenas = resenaRepo.findByProductoId(productoId);
        
        return resenas.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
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