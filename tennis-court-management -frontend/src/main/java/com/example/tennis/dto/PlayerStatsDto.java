package com.example.tennis.dto;

import lombok.Data;

@Data
public class PlayerStatsDto {
    private int totalBookings;
    private int upcomingBookings;
    private int completedBookings;
    private double totalSpent;
    private String favoriteCourtType;
    private String membershipLevel;
}
