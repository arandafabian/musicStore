package tpo.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import tpo.entity.Descuento;
import tpo.repositories.interfaces.IDescuentoRepositorio;

import java.util.List;

@RestController
@RequestMapping(path = "/api/admin/descuentos", produces = MediaType.APPLICATION_JSON_VALUE)
@RequiredArgsConstructor
public class DecuentosAdminControlador {

    private final IDescuentoRepositorio repo;

    @GetMapping
    public List<Descuento> listar() {
        return repo.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Descuento crear(@RequestBody Descuento d) {
        normalizarAlcance(d);
        return repo.save(d);
    }

    @PutMapping("/{id}")
    public Descuento actualizar(@PathVariable Long id, @RequestBody Descuento d) {
        d.setId(id);
        normalizarAlcance(d);
        return repo.save(d);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        repo.deleteById(id);
    }

    private void normalizarAlcance(Descuento d) {
        int n = (d.getProducto()!=null?1:0) + (d.getCategoria()!=null?1:0) + (d.isEsGlobal()?1:0);
        if (n != 1) throw new IllegalArgumentException("Definí exactamente un alcance: producto, categoría o global.");
    }
}
