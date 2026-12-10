package cl.barberia.system.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "blog_posts")
@Getter
@Setter
public class BlogPost {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(length = 120, nullable = false)
  private String title;

  @Column(length = 40, nullable = false)
  private String category;

  @Column(nullable = false)
  private LocalDate publishedAt;

  @Column(nullable = false)
  private int readingMinutes;

  @Column(length = 500, nullable = false)
  private String excerpt;
}
