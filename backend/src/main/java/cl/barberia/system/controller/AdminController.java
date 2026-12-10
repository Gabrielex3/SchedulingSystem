package cl.barberia.system.controller;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@Tag(name = "Admin")
@RequestMapping("/api/admin")
public class AdminController {

  private final Accounts accounts;
  private final Agenda agenda;
  private final Content content;

  @GetMapping("/clients")
  @Operation(summary = "GET /api/admin/clients")
  public ResponseEntity<?> getClients() {
    return ResponseEntity.ok(accounts.clients());
  }

  @GetMapping("/barbers")
  @Operation(summary = "GET /api/admin/barbers")
  public ResponseEntity<?> getBarbers() {
    return ResponseEntity.ok(accounts.team(false));
  }

  @GetMapping("/services")
  @Operation(summary = "GET /api/admin/services")
  public ResponseEntity<?> getServices() {
    return ResponseEntity.ok(accounts.menu());
  }

  @PostMapping("/services")
  @Operation(summary = "POST /api/admin/services")
  public ResponseEntity<?> postService(@Valid @RequestBody ServiceRequest body) {
    return ResponseEntity.ok(accounts.createService(body));
  }

  @PutMapping("/services/{service}")
  @Operation(summary = "PUT /api/admin/services/{service}")
  public ResponseEntity<?> putService(
    @PathVariable long service,
    @Valid @RequestBody ServiceRequest body
  ) {
    return ResponseEntity.ok(accounts.updateService(service, body));
  }

  @DeleteMapping("/services/{service}")
  @Operation(summary = "DELETE /api/admin/services/{service}")
  public ResponseEntity<?> deleteService(@PathVariable long service) {
    accounts.deleteService(service);
    return ResponseEntity.noContent().build();
  }

  @GetMapping("/blog")
  @Operation(summary = "GET /api/admin/blog")
  public ResponseEntity<?> getBlog() {
    return ResponseEntity.ok(content.posts());
  }

  @PostMapping("/blog")
  @Operation(summary = "POST /api/admin/blog")
  public ResponseEntity<?> postBlog(@Valid @RequestBody BlogPostRequest body) {
    return ResponseEntity.ok(content.create(body));
  }

  @PutMapping("/blog/{post}")
  @Operation(summary = "PUT /api/admin/blog/{post}")
  public ResponseEntity<?> putBlog(
    @PathVariable long post,
    @Valid @RequestBody BlogPostRequest body
  ) {
    return ResponseEntity.ok(content.update(post, body));
  }

  @DeleteMapping("/blog/{post}")
  @Operation(summary = "DELETE /api/admin/blog/{post}")
  public ResponseEntity<?> deleteBlog(@PathVariable long post) {
    content.delete(post);
    return ResponseEntity.noContent().build();
  }

  @PostMapping("/barbers")
  @Operation(summary = "POST /api/admin/barbers")
  public ResponseEntity<?> postBarbers(@Valid @RequestBody Register body) {
    return ResponseEntity.ok(accounts.register(body, "BARBER"));
  }

  @PutMapping("/barbers/{user}/profile")
  @Operation(summary = "PUT /api/admin/barbers/{user}/profile")
  public ResponseEntity<?> putBarbersUserProfile(
    @PathVariable long user,
    @Valid @RequestBody Professional body
  ) {
    return ResponseEntity.ok(accounts.professional(user, body));
  }

  @PutMapping("/users/{user}/active")
  @Operation(summary = "PUT /api/admin/users/{user}/active")
  public ResponseEntity<?> putUsersUserActive(
    @PathVariable long user,
    @Valid @RequestBody Active body
  ) {
    return ResponseEntity.ok(accounts.active(user, body));
  }

  @GetMapping("/reservations")
  @Operation(summary = "GET /api/admin/reservations")
  public ResponseEntity<?> getReservations(
    @RequestParam(required = false) LocalDate date,
    @RequestParam(required = false) Long barber,
    @RequestParam(required = false) String status
  ) {
    return ResponseEntity.ok(agenda.all(date, barber, status));
  }

  @GetMapping("/metrics")
  @Operation(summary = "GET /api/admin/metrics")
  public ResponseEntity<?> getMetrics() {
    return ResponseEntity.ok(agenda.metrics());
  }
}
