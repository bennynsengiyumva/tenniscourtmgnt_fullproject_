package com.tenniscourtmanagement.dto.request;

import lombok.Data;

@Data
public class PaymentProcessRequest {
    private double amount;
    private String paymentMethod; // "CARD", "CASH", etc.
    private String paymentDetails; // Could be card last 4 digits or other info
}