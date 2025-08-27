package com.tenniscourtmanagement.model;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "coach_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class CoachApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * The user applying to become a coach (likely a player initially).
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "player_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User player;

    @Column(nullable = false, length = 255)
    private String certification;

    @Column(nullable = false, length = 1000)
    private String experience;

    /**
     * Stores URLs or paths to uploaded documents.
     */
    @ElementCollection
    @CollectionTable(name = "coach_application_documents", joinColumns = @JoinColumn(name = "application_id"))
    @Column(name = "document_url", nullable = false)
    private List<String> documentUrls;

    /**
     * Application status: Pending, Approved, Rejected, etc.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    /**
     * Users involved in approval workflow.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "received_by")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User receivedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hr_approved_by")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User hrApprovedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operations_approved_by")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private User operationsApprovedBy;

    /**
     * Audit fields.
     */
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    /**
     * Letter-related fields for approval workflow.
     */
    @Column(nullable = false)
    private boolean letterGenerated = false;

    @Column(length = 500)
    private String letterUrl;

    @Column(nullable = false)
    private boolean hrSigned = false;

    @Column(nullable = false)
    private boolean operationsSigned = false;

    /**
     * Stores letter as Base64 for PDF (if needed).
     */
    @Lob
    @Column(columnDefinition = "TEXT")
    private String letterBase64;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public enum ApplicationStatus {
        PENDING,
        DOCUMENTS_RECEIVED,
        HR_APPROVED,
        OPERATIONS_APPROVED,
        APPROVED,
        REJECTED
    }
}