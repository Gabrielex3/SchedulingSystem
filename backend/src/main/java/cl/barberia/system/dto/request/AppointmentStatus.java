package cl.barberia.system.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AppointmentStatus(@NotBlank String status) {}
