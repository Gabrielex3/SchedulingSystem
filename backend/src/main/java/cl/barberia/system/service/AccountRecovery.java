package cl.barberia.system.service;

import cl.barberia.system.dto.request.RecoverySubmission;
import cl.barberia.system.dto.request.RecoveryVerification;
import cl.barberia.system.dto.response.RecoveryReceipt;
import cl.barberia.system.dto.response.RecoveryVerificationResult;
import cl.barberia.system.model.AccountRecoveryRequest;
import cl.barberia.system.model.User;
import cl.barberia.system.repository.AccountRecoveryRepository;
import cl.barberia.system.repository.UserRepository;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AccountRecovery {

  private static final String PENDING = "PENDING";
  private static final int MAX_CODE_ATTEMPTS = 5;
  private static final SecureRandom RANDOM = new SecureRandom();

  private final AccountRecoveryRepository requests;
  private final UserRepository users;
  private final PasswordEncoder passwords;
  private final RecoveryMailer mailer;

  @Transactional
  public RecoveryReceipt submit(RecoverySubmission submission) {
    String requestType = submission.requestType().toUpperCase(Locale.ROOT);
    String accountEmail = normalize(submission.accountEmail());
    String fullName = trimToNull(submission.fullName());
    String phone = trimToNull(submission.phone());
    if (requestType.equals("PASSWORD") && accountEmail == null) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Indica el correo asociado a tu cuenta."
      );
    }
    if (
      requestType.equals("EMAIL") &&
      (fullName == null || phone == null)
    ) {
      throw new ResponseStatusException(
        HttpStatus.BAD_REQUEST,
        "Indica el nombre y el teléfono asociados a tu cuenta."
      );
    }

    User account = findAccount(requestType, accountEmail, fullName, phone);
    LocalDateTime now = now();
    if (account != null) {
      account = users.lockForRecovery(account.getId()).orElse(null);
    }
    if (account != null) {
      List<AccountRecoveryRequest> pending = requests.findByAccountEmailAndRequestTypeAndStatus(
        account.getEmail(),
        requestType,
        PENDING
      );
      AccountRecoveryRequest unexpired = pending
        .stream()
        .filter(request -> request.getExpiresAt().isAfter(now))
        .findFirst()
        .orElse(null);
      if (unexpired != null) {
        return new RecoveryReceipt(
          unexpired.getId(),
          unexpired.getExpiresAt()
        );
      }
      requests.supersedePending(account.getEmail(), requestType);
    }

    String code = account == null ? null : newVerificationCode();
    AccountRecoveryRequest request = new AccountRecoveryRequest();
    request.setRequestType(requestType);
    request.setAccountEmail(
      account == null
        ? (requestType.equals("PASSWORD") ? accountEmail : null)
        : account.getEmail()
    );
    request.setContactEmail(account == null ? null : account.getEmail());
    request.setFullName(fullName);
    request.setPhone(phone);
    request.setStatus(account == null ? "NO_MATCH" : PENDING);
    request.setVerificationCodeHash(
      code == null ? null : passwords.encode(code)
    );
    request.setVerificationAttempts(0);
    request.setCreatedAt(now);
    request.setExpiresAt(now.plusMinutes(2));
    requests.saveAndFlush(request);

    if (account != null) {
      mailer.sendVerificationCode(account.getEmail(), code);
    }
    return new RecoveryReceipt(request.getId(), request.getExpiresAt());
  }

  @Transactional
  public RecoveryVerificationResult verify(
    long requestId,
    RecoveryVerification verification
  ) {
    AccountRecoveryRequest request = requests.lockById(requestId).orElse(null);
    if (
      request == null ||
      !PENDING.equals(request.getStatus()) ||
      request.getVerificationCodeHash() == null
    ) {
      return invalidCode();
    }

    LocalDateTime now = now();
    if (!request.getExpiresAt().isAfter(now)) {
      request.setStatus("EXPIRED");
      requests.save(request);
      return invalidCode();
    }
    if (request.getVerificationAttempts() >= MAX_CODE_ATTEMPTS) {
      request.setStatus("LOCKED");
      requests.save(request);
      return invalidCode();
    }
    if (
      !passwords.matches(
        verification.code(),
        request.getVerificationCodeHash()
      )
    ) {
      int attempts = request.getVerificationAttempts() + 1;
      request.setVerificationAttempts(attempts);
      if (attempts >= MAX_CODE_ATTEMPTS) {
        request.setStatus("LOCKED");
      }
      requests.save(request);
      return invalidCode();
    }

    if ("PASSWORD".equals(request.getRequestType())) {
      if (verification.newPassword() == null) {
        return new RecoveryVerificationResult(
          false,
          "Ingresa una nueva contraseña.",
          null
        );
      }
      User account = users.findByEmail(request.getAccountEmail()).orElse(null);
      if (account == null || !account.isActive()) {
        request.setStatus("NO_MATCH");
        requests.save(request);
        return invalidCode();
      }
      account.setPasswordHash(passwords.encode(verification.newPassword()));
      request.setStatus("COMPLETED");
      request.setVerifiedAt(now);
      requests.save(request);
      return new RecoveryVerificationResult(
        true,
        "La contraseña se actualizó correctamente.",
        null
      );
    }

    request.setStatus("VERIFIED");
    request.setVerifiedAt(now);
    request.setRecoveredEmail(request.getAccountEmail());
    requests.save(request);
    return new RecoveryVerificationResult(
      true,
      "Correo recuperado.",
      request.getAccountEmail()
    );
  }

  private User findAccount(
    String requestType,
    String accountEmail,
    String fullName,
    String phone
  ) {
    if (requestType.equals("PASSWORD")) {
      return users
        .findByEmail(accountEmail)
        .filter(User::isActive)
        .orElse(null);
    }

    List<User> matchingAccounts = users
      .findByNameIgnoreCaseAndPhone(fullName, phone)
      .stream()
      .filter(User::isActive)
      .filter(user -> !"ADMIN".equals(user.getRole()))
      .toList();
    return matchingAccounts.size() == 1 ? matchingAccounts.get(0) : null;
  }

  private RecoveryVerificationResult invalidCode() {
    return new RecoveryVerificationResult(
      false,
      "El código no es válido. Puede haber vencido; solicita uno nuevo.",
      null
    );
  }

  private static String newVerificationCode() {
    return String.format(Locale.ROOT, "%06d", RANDOM.nextInt(1_000_000));
  }

  private static String normalize(String value) {
    String trimmed = trimToNull(value);
    return trimmed == null ? null : trimmed.toLowerCase(Locale.ROOT);
  }

  private static String trimToNull(String value) {
    if (value == null || value.isBlank()) return null;
    return value.trim();
  }

  private static LocalDateTime now() {
    return LocalDateTime.now(ZoneOffset.UTC);
  }
}
