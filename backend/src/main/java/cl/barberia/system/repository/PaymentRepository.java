package cl.barberia.system.repository;

import cl.barberia.system.model.*;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  Optional<Payment> findByAppointmentId(Long id);

  @Query("select sum(p.amount) from Payment p where p.status='APPROVED'")
  Optional<java.math.BigDecimal> approvedIncome();
}
