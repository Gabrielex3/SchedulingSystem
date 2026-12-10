package cl.barberia.system.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "shop_profile")
@Getter
@Setter
public class ShopProfile {

  @Id
  private Long id;

  @Column(length = 1200, nullable = false)
  private String about;
}
