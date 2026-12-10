package cl.barberia.system.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.*;

@Entity
@Table(name = "appointments")
@Getter
@Setter
public class Appointment {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne
  private User client;

  @Column(length = 100)
  private String guestName;

  @Column(length = 254)
  private String guestEmail;

  @Column(length = 20, nullable = false, unique = true)
  private String trackingCode;

  @Column(nullable = false)
  private int rescheduleCount;

  @ManyToOne(optional = false)
  private Barber barber;

  @ManyToOne(optional = false)
  private BarberServiceItem service;

  @Column(nullable = false)
  private LocalDateTime startAt;

  @Column(nullable = false)
  private LocalDateTime endAt;

  @Column(length = 24, nullable = false)
  private String status;
}
