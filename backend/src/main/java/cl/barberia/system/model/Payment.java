package cl.barberia.system.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;

@Entity
@Table(name = "payments")
@Getter
@Setter
public class Payment {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(optional = false)
  private Appointment appointment;

  @Column(precision = 12, scale = 0, nullable = false)
  private BigDecimal amount;

  @Column(length = 24, nullable = false)
  private String status;

  @Column(length = 1000)
  private String checkoutUrl;

  @Column(unique = true)
  private Long providerId;
}
