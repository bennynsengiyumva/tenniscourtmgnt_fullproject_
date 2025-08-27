package com.tenniscourtmanagement.dto.request;

import lombok.Data;

@Data
public class CoachApplicationRequest {
    private String coachingSpecialty;
    private String yearsOfExperience;
    private String coachingCertification;
    private String bio;
    private Double hourlyRate;
}
