package cl.barberia.system.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;

@Entity
@Table(name = "services")
@Getter
@Setter
public class BarberServiceItem {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(length = 100, nullable = false)
  private String name;

  @Column(length = 500, nullable = false)
  private String description;

  @Column(nullable = false)
  private int minutes;

  @Column(precision = 12, scale = 0, nullable = false)
  private BigDecimal price;
}
