package com.tenniscourtmanagement.model;

import lombok.Data;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "coach_applications")
public class CoachApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "player_id", nullable = false)
    private User player;

    @Column(nullable = false)
    private String coachingSpecialty;

    @Column(nullable = false)
    private String yearsOfExperience;

    @Column(nullable = false)
    private String coachingCertification;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(nullable = false)
    private Double hourlyRate;

    @Enumerated(EnumType.STRING)
    private ApplicationStatus status = ApplicationStatus.PENDING_RECEPTIONIST_REVIEW;

    @ManyToOne
    @JoinColumn(name = "received_by")
    private User receivedBy;

    @ManyToOne
    @JoinColumn(name = "hr_approved_by")
    private User hrApprovedBy;

    @ManyToOne
    @JoinColumn(name = "operations_approved_by")
    private User operationsApprovedBy;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @Column
    private LocalDateTime updatedAt;

    @Column(columnDefinition = "TEXT")
    private String receptionistNotes;

    @Column(columnDefinition = "TEXT")
    private String hrNotes;

    @Column(columnDefinition = "TEXT")
    private String operationsNotes;

    @Column(columnDefinition = "TEXT")
    private String adminNotes;

    @Column
    private String signedLetterUrl;

    public enum ApplicationStatus {
        PENDING_RECEPTIONIST_REVIEW,
        PENDING_HR_REVIEW,
        PENDING_OPERATIONS_REVIEW,
        PENDING_ADMIN_APPROVAL,
        APPROVED,
        REJECTED
    }
}
