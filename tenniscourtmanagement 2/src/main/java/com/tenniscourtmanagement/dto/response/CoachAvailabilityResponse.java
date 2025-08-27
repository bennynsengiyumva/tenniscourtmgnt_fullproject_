package com.tenniscourtmanagement.dto.response;

import lombok.Data;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Data
public class CoachAvailabilityResponse {
    private Long id;
    private DayOfWeek dayOfWeek;
    private LocalTime startTime;
    private LocalTime endTime;
    private boolean isRecurring;
    private LocalDateTime validFrom;
    private LocalDateTime validTo;
}