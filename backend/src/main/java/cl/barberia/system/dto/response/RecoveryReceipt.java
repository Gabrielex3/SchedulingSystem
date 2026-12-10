package cl.barberia.system.dto.response;

import java.time.LocalDateTime;

public record RecoveryReceipt(Long requestId, LocalDateTime expiresAt) {}
