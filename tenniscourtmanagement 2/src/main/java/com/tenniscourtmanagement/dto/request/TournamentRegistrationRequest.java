package com.tenniscourtmanagement.dto.request;

import lombok.Data;
import jakarta.validation.constraints.*;

@Data
public class TournamentRegistrationRequest {
    @NotBlank(message = "Payment method is required")
    private String paymentMethod;

    @PositiveOrZero(message = "Discount must be a positive number or zero")
    private double discountPercentage = 0.0;

    @AssertTrue(message = "Terms and conditions must be accepted")
    private boolean termsAccepted;
}