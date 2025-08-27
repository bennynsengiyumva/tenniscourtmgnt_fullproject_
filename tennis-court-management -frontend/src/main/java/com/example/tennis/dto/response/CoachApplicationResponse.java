package com.tenniscourtmanagement.dto.response;

import lombok.Data;

@Data
public class CoachApplicationResponse {
    private Long id;
    private String coachingSpecialty;
    private String yearsOfExperience;
    private String coachingCertification;
    private String bio;
    private Double hourlyRate;
    private String status;
    private String receptionistNotes;
    private String hrNotes;
    private String operationsNotes;
    private String adminNotes;
    private String signedLetterUrl;
}
