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

  @ManyToOne(optional = false)
  private User client;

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
