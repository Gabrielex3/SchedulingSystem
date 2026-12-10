package cl.barberia.system.service;

import cl.barberia.system.dto.request.*;
import cl.barberia.system.dto.response.*;
import cl.barberia.system.model.*;
import cl.barberia.system.repository.*;
import cl.barberia.system.security.JwtService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

@Service
@Transactional
@RequiredArgsConstructor
public class Accounts {

  private final UserRepository users;
  private final BarberRepository barbers;
  private final BarberServiceItemRepository services;
  private final PasswordEncoder passwords;
  private final JwtService jwt;

  static Account view(User u) {
    return new Account(
      u.getId(),
      u.getName(),
      u.getEmail(),
      u.getPhone(),
      u.getRole(),
      u.isActive()
    );
  }

  static ProfessionalView view(Barber b) {
    return new ProfessionalView(
      b.getId(),
      view(b.getUser()),
      b.getSpecialty(),
      b.getBio(),
      b.getPhoto()
    );
  }

  public Account me(long id) {
    return view(users.findById(id).orElseThrow());
  }

  public List<Account> clients() {
    return users.findByRole("CLIENT").stream().map(Accounts::view).toList();
  }

  public Account register(Register r, String role) {
    if (
      users.findByEmail(r.email().trim()).isPresent()
    ) throw new ResponseStatusException(
      HttpStatus.CONFLICT,
      "Correo registrado"
    );
    User u = new User();
    u.setEmail(r.email().trim().toLowerCase(Locale.ROOT));
    u.setName(r.name());
    u.setPhone(r.phone());
    u.setPasswordHash(passwords.encode(r.password()));
    u.setActive(true);
    u.setRole(role);
    users.save(u);
    if (role.equals("BARBER")) {
      Barber b = new Barber();
      b.setUser(u);
      b.setSpecialty("Barbería clásica");
      barbers.save(b);
    }
    return view(u);
  }

  public Token login(Login r) {
    User u = users.findByEmail(r.email()).orElseThrow(Accounts::denied);
    if (
      !u.isActive() ||
      u.getPasswordHash() == null ||
      !passwords.matches(r.password(), u.getPasswordHash())
    ) throw denied();
    return new Token(jwt.issue(u));
  }

  private static ResponseStatusException denied() {
    return new ResponseStatusException(
      HttpStatus.UNAUTHORIZED,
      "Credenciales inválidas"
    );
  }

  public String google(String email, String sub, String name) {
    User u = users.findByEmail(email).orElseGet(() -> {
      User fresh = new User();
      fresh.setEmail(email);
      fresh.setGoogleSubject(sub);
      fresh.setName(name);
      fresh.setRole("CLIENT");
      fresh.setActive(true);
      return users.save(fresh);
    });
    if (!u.isActive() || !sub.equals(u.getGoogleSubject())) throw denied();
    return jwt.issue(u);
  }

  public Account profile(long id, Profile p) {
    User u = users.findById(id).orElseThrow();
    u.setName(p.name());
    u.setPhone(p.phone());
    return view(u);
  }

  public Account active(long id, Active a) {
    User u = users.findById(id).orElseThrow();
    if ("ADMIN".equals(u.getRole())) throw new ResponseStatusException(
      HttpStatus.FORBIDDEN
    );
    u.setActive(a.active());
    return view(u);
  }

  public List<ProfessionalView> team(boolean all) {
    return (all ? barbers.findAll() : barbers.findByUserActiveTrue())
      .stream()
      .map(Accounts::view)
      .toList();
  }

  public ProfessionalView professional(long id) {
    return view(barbers.findByUserId(id).orElseThrow());
  }

  public ProfessionalView professional(long userId, Professional p) {
    Barber b = barbers.findByUserId(userId).orElseThrow();
    b.setSpecialty(p.specialty());
    b.setBio(p.bio());
    b.setPhoto(p.photo());
    return view(b);
  }

  public List<ServiceView> menu() {
    return services
      .findAll()
      .stream()
      .map(s ->
        new ServiceView(
          s.getId(),
          s.getName(),
          s.getDescription(),
          s.getMinutes(),
          s.getPrice()
        )
      )
      .toList();
  }

  public ServiceView createService(ServiceRequest request) {
    BarberServiceItem service = new BarberServiceItem();
    return saveService(service, request);
  }

  public ServiceView updateService(long id, ServiceRequest request) {
    BarberServiceItem service = services.findById(id).orElseThrow(() ->
      new ResponseStatusException(HttpStatus.NOT_FOUND, "Servicio no encontrado")
    );
    return saveService(service, request);
  }

  public void deleteService(long id) {
    if (!services.existsById(id)) throw new ResponseStatusException(
      HttpStatus.NOT_FOUND,
      "Servicio no encontrado"
    );
    try {
      services.deleteById(id);
      services.flush();
    } catch (DataIntegrityViolationException conflict) {
      throw new ResponseStatusException(
        HttpStatus.CONFLICT,
        "No se puede eliminar un servicio con reservas asociadas",
        conflict
      );
    }
  }

  private ServiceView saveService(BarberServiceItem service, ServiceRequest request) {
    service.setName(request.name().trim());
    service.setDescription(request.description().trim());
    service.setMinutes(request.minutes());
    service.setPrice(request.price());
    BarberServiceItem saved = services.save(service);
    return new ServiceView(
      saved.getId(),
      saved.getName(),
      saved.getDescription(),
      saved.getMinutes(),
      saved.getPrice()
    );
  }
}
