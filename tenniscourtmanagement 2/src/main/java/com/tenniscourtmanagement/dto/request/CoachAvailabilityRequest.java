package com.tenniscourtmanagement.dto.request;

import lombok.Data;
import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Data
public class CoachAvailabilityRequest {
    private DayOfWeek dayOfWeek;
    private LocalTime startTime;
    private LocalTime endTime;
    private boolean isRecurring;
    private LocalDateTime validFrom;
    private LocalDateTime validTo;
}