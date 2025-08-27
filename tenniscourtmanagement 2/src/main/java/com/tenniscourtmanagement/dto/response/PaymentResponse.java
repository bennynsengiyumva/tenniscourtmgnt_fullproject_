package com.tenniscourtmanagement.dto.response;

import com.tenniscourtmanagement.model.PaymentStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PaymentResponse {
    private Long id;
    private UserResponse user;
    private double amount;
    private String currency;
    private PaymentStatus status;
    private String paymentMethod;
    private String transactionId;
    private String description;
    private BookingResponse booking;
    private TournamentResponse tournament;
    private LocalDateTime createdAt;
    private LocalDateTime processedAt;
}