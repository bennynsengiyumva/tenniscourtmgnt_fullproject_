package com.tenniscourtmanagement.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;


    @Entity
@Table(name = "leave_requests")
@Data
public class LeaveRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "coach_id", nullable = false)
    private User coach;
    
    private LocalDate startDate;
    private LocalDate endDate;
    private String reason;
    
    @Enumerated(EnumType.STRING)
    private LeaveStatus status = LeaveStatus.PENDING;
    
    @ManyToOne
    @JoinColumn(name = "hr_approver_id")
    private User hrApprover;
    
    @ManyToOne
    @JoinColumn(name = "scheduling_approver_id")
    private User schedulingApprover;
    
    @ManyToOne
    @JoinColumn(name = "operations_approver_id")
    private User operationsApprover;
    @ManyToOne
@JoinColumn(name = "rejected_by_id")
private User rejectedBy;

    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

