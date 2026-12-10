package cl.barberia.system.repository;

import cl.barberia.system.model.*;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface BarberServiceItemRepository
  extends JpaRepository<BarberServiceItem, Long> {}
