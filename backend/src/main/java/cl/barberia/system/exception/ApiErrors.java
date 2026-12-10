package cl.barberia.system.exception;

import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class ApiErrors {

  private ResponseEntity<?> error(int status, String message) {
    return ResponseEntity.status(status).body(
      Map.of("status", status, "message", message)
    );
  }

  @ExceptionHandler(ErrorResponseException.class)
  ResponseEntity<?> http(ErrorResponseException e) {
    return error(
      e.getStatusCode().value(),
      Objects.toString(e.getBody().getDetail(), "Error de solicitud")
    );
  }

  @ExceptionHandler(NoSuchElementException.class)
  ResponseEntity<?> missing() {
    return error(404, "Recurso no encontrado");
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<?> conflict() {
    return error(409, "El registro entra en conflicto con datos existentes");
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<?> validation(MethodArgumentNotValidException e) {
    return error(
      400,
      e
        .getBindingResult()
        .getFieldErrors()
        .stream()
        .map(f -> f.getField() + " " + f.getDefaultMessage())
        .findFirst()
        .orElse("Datos inválidos")
    );
  }

  @ExceptionHandler({
    MethodArgumentTypeMismatchException.class,
    HttpMessageNotReadableException.class,
    ServletRequestBindingException.class,
  })
  ResponseEntity<?> invalid() {
    return error(400, "Parámetros inválidos");
  }
}
