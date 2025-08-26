package tpo.repositories.interfaces;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import tpo.entity.Instrumento;

public interface IInstrumentoRepositorio extends JpaRepository<Instrumento, Long>, JpaSpecificationExecutor<Instrumento> {
}
