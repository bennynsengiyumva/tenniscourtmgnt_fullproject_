package com.tenniscourtmanagement.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CourtResponse {
    private Long id;
    private String name;
    private String surfaceType;
    private boolean isIndoor;
    private boolean isLighted;
    private double hourlyRate;
    private boolean isActive;
    private String maintenanceNotes;
    private LocalDateTime lastMaintenanceDate;
    private LocalDateTime nextMaintenanceDate;
    
}