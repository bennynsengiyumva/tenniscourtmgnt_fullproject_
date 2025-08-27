package com.tenniscourtmanagement.dto.response;

import com.tenniscourtmanagement.model.BookingStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class BookingResponse {
    private Long id;
    private String notes;
    private CourtResponse court;
    private UserResponse player;
    private UserResponse coach;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private double totalCost;
    private BookingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime canceledAt;
    private String cancelReason;
}