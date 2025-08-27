package com.tenniscourtmanagement.dto.request;

import lombok.Data;
 import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Data
public class BookingCreateRequest  {
    @NotNull 
    private Long courtId;
    
    private Long coachId;
    
    @NotNull
    private LocalDateTime startTime;
    
    @NotNull
    private LocalDateTime endTime;
    
    private String notes;
    private String playerEmail;
           
}