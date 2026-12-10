package cl.barberia.system.service;

import cl.barberia.system.dto.request.BlogPostRequest;
import cl.barberia.system.dto.response.BlogPostView;
import cl.barberia.system.model.BlogPost;
import cl.barberia.system.repository.BlogPostRepository;
import cl.barberia.system.repository.ShopProfileRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
@RequiredArgsConstructor
public class Content {

  private final BlogPostRepository posts;
  private final ShopProfileRepository profile;

  @Transactional(readOnly = true)
  public List<BlogPostView> posts() {
    return posts.findAllByOrderByPublishedAtDescIdDesc().stream().map(Content::view).toList();
  }

  @Transactional(readOnly = true)
  public String about() {
    return profile.findById(1L).orElseThrow(() ->
      new ResponseStatusException(HttpStatus.NOT_FOUND, "Descripción no encontrada")
    ).getAbout();
  }

  public BlogPostView create(BlogPostRequest request) {
    return view(posts.save(from(request, new BlogPost())));
  }

  public BlogPostView update(long id, BlogPostRequest request) {
    BlogPost post = posts.findById(id).orElseThrow(() ->
      new ResponseStatusException(HttpStatus.NOT_FOUND, "Artículo no encontrado")
    );
    return view(posts.save(from(request, post)));
  }

  public void delete(long id) {
    if (!posts.existsById(id)) throw new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Artículo no encontrado"
    );
    posts.deleteById(id);
  }

  private static BlogPost from(BlogPostRequest request, BlogPost post) {
    post.setTitle(request.title().trim());
    post.setCategory(request.category().trim());
    post.setPublishedAt(request.date());
    post.setReadingMinutes(request.read());
    post.setExcerpt(request.excerpt().trim());
    return post;
  }

  private static BlogPostView view(BlogPost post) {
    return new BlogPostView(
      post.getId(),
      post.getTitle(),
      post.getCategory(),
      post.getPublishedAt(),
      post.getReadingMinutes(),
      post.getExcerpt()
    );
  }
}
