package cl.barberia.system.repository;

import cl.barberia.system.model.BlogPost;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BlogPostRepository extends JpaRepository<BlogPost, Long> {
  List<BlogPost> findAllByOrderByPublishedAtDescIdDesc();
}
