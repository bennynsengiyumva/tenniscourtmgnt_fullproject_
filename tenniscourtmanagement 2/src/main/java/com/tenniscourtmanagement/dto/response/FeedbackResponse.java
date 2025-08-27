package com.tenniscourtmanagement.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class FeedbackResponse {
    private Long id;
    private UserResponse user;
    private String title;
    private String content;
    private int rating;
    private BookingResponse booking;
    private UserResponse coach;
    private LocalDateTime createdAt;
}