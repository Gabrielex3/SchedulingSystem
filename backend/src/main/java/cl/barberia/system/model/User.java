package cl.barberia.system.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(length = 100, nullable = false)
  private String name;

  @Column(length = 254, nullable = false, unique = true)
  private String email;

  @Column(length = 25)
  private String phone;

  @Column(length = 100)
  private String passwordHash;

  @Column(unique = true)
  private String googleSubject;

  @Column(length = 16, nullable = false)
  private String role;

  @Column(nullable = false)
  private boolean active;
}
