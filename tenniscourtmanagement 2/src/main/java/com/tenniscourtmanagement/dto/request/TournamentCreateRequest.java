package com.tenniscourtmanagement.dto.request;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TournamentCreateRequest {
    private String name;
    private String description;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private LocalDateTime registrationDeadline;
    private int maxParticipants;
    private double entryFee;
}