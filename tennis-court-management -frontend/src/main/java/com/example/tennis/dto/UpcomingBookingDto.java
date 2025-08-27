package com.example.tennis.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UpcomingBookingDto {
    private Long id;
    private String courtName;
    private LocalDateTime startTime; // Use LocalDateTime for date and time
    private String status;
    private String coachName; // Can be null if no coach

    // Constructor is removed as it's redundant with Lombok's @Data annotation
}
