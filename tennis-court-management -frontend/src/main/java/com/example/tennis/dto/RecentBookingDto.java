package com.example.tennis.dto;

import java.time.LocalDateTime;

public class RecentBookingDto {
    private Long id;
    private String playerName;
    private String courtName;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private Double amount;

    // Constructors
    public RecentBookingDto() {
    }

    public RecentBookingDto(Long id, String playerName, String courtName, LocalDateTime startTime, LocalDateTime endTime, String status, Double amount) {
        this.id = id;
        this.playerName = playerName;
        this.courtName = courtName;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = status;
        this.amount = amount;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void void setPlayerName(String playerName) {
        this.playerName = playerName;
    }

    public String getCourtName() {
        return courtName;
    }

    public void setCourtName(String courtName) {
        this.courtName = courtName;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }
}
