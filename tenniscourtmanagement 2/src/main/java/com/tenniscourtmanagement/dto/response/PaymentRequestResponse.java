package com.tenniscourtmanagement.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PaymentRequestResponse {
    private double amount;
    private String description;
    private String referenceId; // bookingId or tournamentId
    private String type; // "BOOKING" or "TOURNAMENT"
}
