package cl.barberia.system.repository;

import cl.barberia.system.model.*;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByEmail(String email);
  List<User> findByNameIgnoreCaseAndPhone(String name, String phone);
  List<User> findByRole(String role);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select u from User u where u.id=:id")
  Optional<User> lockForRecovery(@Param("id") long id);
}
