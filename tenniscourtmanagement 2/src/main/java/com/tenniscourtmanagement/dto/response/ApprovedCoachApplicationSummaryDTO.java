package com.tenniscourtmanagement.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApprovedCoachApplicationSummaryDTO {
    private String email;
    private String firstName;
    private String statusWord; // "APPROVED"
}