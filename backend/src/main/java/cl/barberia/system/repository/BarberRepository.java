package cl.barberia.system.repository;

import cl.barberia.system.model.*;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface BarberRepository extends JpaRepository<Barber, Long> {
  List<Barber> findByUserActiveTrue();
  Optional<Barber> findByUserId(Long id);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select b from Barber b where b.id=:id")
  Optional<Barber> lockById(Long id);
}
