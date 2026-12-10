package cl.barberia.system.repository;

import cl.barberia.system.model.*;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByEmail(String email);
  List<User> findByRole(String role);
}
