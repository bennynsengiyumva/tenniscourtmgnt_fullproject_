package com.tenniscourtmanagement.dto.response;

import com.tenniscourtmanagement.model.TournamentStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TournamentResponse {
    private Long id;
    private String name;
    private String description;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private LocalDateTime registrationDeadline;
    private int maxParticipants;
    private int currentParticipants;
    private double entryFee;
    private TournamentStatus status;
}