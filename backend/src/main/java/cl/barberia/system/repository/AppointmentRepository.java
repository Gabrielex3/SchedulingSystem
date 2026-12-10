package cl.barberia.system.repository;

import cl.barberia.system.model.*;
import java.time.LocalDateTime;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface AppointmentRepository
  extends JpaRepository<Appointment, Long>
{
  List<Appointment> findByBarberIdAndStartAtLessThanAndEndAtGreaterThanAndStatusNot(
    Long barber,
    LocalDateTime end,
    LocalDateTime start,
    String status
  );
  List<Appointment> findByClientIdOrderByStartAtDesc(Long id);
  List<Appointment> findByGuestEmailIgnoreCaseOrderByStartAtDesc(String email);
  List<Appointment> findByBarberIdOrderByStartAt(Long id);
  Optional<Appointment> findByTrackingCode(String code);
  Optional<Appointment> findByGuestEmailIgnoreCaseAndTrackingCode(String email, String code);

  interface CountRow {
    String getLabel();
    Long getTotal();
  }

  @Query(
    "select a.status as label, count(a) as total from Appointment a group by a.status"
  )
  List<CountRow> totalsByStatus();

  @Query(
    "select concat(b.user.name, ' #', str(b.id)) as label, count(a) as total from Appointment a join a.barber b where a.status='CONFIRMED' group by b.id,b.user.name"
  )
  List<CountRow> confirmedByBarber();
}
