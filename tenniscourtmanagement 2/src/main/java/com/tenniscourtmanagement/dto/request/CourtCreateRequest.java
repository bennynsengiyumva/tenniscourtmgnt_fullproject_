package com.tenniscourtmanagement.dto.request;

import lombok.Data;
import java.time.LocalDateTime;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

@Data
public class CourtCreateRequest {
    @NotBlank(message = "Court name is required")
    private String name;
    
    @NotBlank(message = "Surface type is required")
    private String surfaceType;
    
    private boolean isIndoor;
    private boolean isLighted;
    
    @Positive(message = "Hourly rate must be positive")
    private double hourlyRate;
    
    private String maintenanceNotes;
    private LocalDateTime lastMaintenanceDate;
    private LocalDateTime nextMaintenanceDate;
}