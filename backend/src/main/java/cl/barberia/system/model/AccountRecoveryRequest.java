package cl.barberia.system.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "account_recovery_requests")
@Getter
@Setter
public class AccountRecoveryRequest {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(length = 16, nullable = false)
  private String requestType;

  @Column(length = 254)
  private String accountEmail;

  @Column(length = 254)
  private String contactEmail;

  @Column(length = 100)
  private String fullName;

  @Column(length = 25)
  private String phone;

  @Column(length = 16, nullable = false)
  private String status;

  @Column(length = 32)
  private String decisionReason;

  @Column(length = 254)
  private String recoveredEmail;

  @Column(length = 100)
  private String verificationCodeHash;

  @Column(nullable = false)
  private int verificationAttempts;

  @Column(nullable = false)
  private LocalDateTime createdAt;

  @Column(nullable = false)
  private LocalDateTime expiresAt;

  private LocalDateTime reviewedAt;

  private LocalDateTime verifiedAt;
}
