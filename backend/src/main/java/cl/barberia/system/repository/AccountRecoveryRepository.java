package cl.barberia.system.repository;

import cl.barberia.system.model.AccountRecoveryRequest;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AccountRecoveryRepository
  extends JpaRepository<AccountRecoveryRequest, Long> {

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  List<AccountRecoveryRequest> findByAccountEmailAndRequestTypeAndStatus(
    String accountEmail,
    String requestType,
    String status
  );

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select r from AccountRecoveryRequest r where r.id=:id")
  Optional<AccountRecoveryRequest> lockById(@Param("id") long id);

  @Modifying
  @Query("""
    update AccountRecoveryRequest r
    set r.status='SUPERSEDED'
    where r.accountEmail=:accountEmail
      and r.requestType=:requestType
      and r.status='PENDING'
    """)
  int supersedePending(
    @Param("accountEmail") String accountEmail,
    @Param("requestType") String requestType
  );
}
