package cl.barberia.system.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "barbers")
@Getter
@Setter
public class Barber {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(optional = false)
  private User user;

  @Column(length = 120, nullable = false)
  private String specialty;

  @Column(length = 800)
  private String bio;

  @Column(length = 500)
  private String photo;
}
