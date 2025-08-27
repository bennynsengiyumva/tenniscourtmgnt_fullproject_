package com.tenniscourtmanagement.model;

import lombok.Data;
import jakarta.persistence.Column;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;


import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "courts")
public class Court {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String name;
    
    @Column(nullable = false)
    private String surfaceType;
    
    @Column(nullable = false)
    private boolean isIndoor;
    
    @Column(nullable = false)
    private boolean isLighted;
    
    @Column(nullable = false)
    private double hourlyRate;
    
    @Column(nullable = false)
    private boolean isActive = true;
    
    @Column
    private String maintenanceNotes;
    
    @Column
    private LocalDateTime lastMaintenanceDate;
    
    @Column
    private LocalDateTime nextMaintenanceDate;
    
    @Column(nullable = false)
    private LocalDateTime createdAt;
    
    @Column
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}