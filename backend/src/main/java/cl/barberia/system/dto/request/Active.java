package cl.barberia.system.dto.request;

import jakarta.validation.constraints.*;
import java.time.*;

public record Active(@NotNull Boolean active) {}
