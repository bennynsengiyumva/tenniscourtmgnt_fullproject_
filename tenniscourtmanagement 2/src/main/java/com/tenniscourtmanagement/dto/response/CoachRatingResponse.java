package com.tenniscourtmanagement.dto.response;

public class CoachRatingResponse {
    private UserResponse coach;
    private Double averageRating;

    public CoachRatingResponse() {
    }

    public CoachRatingResponse(UserResponse coach, Double averageRating) {
        this.coach = coach;
        this.averageRating = averageRating;
    }

    // Getters and setters
    public UserResponse getCoach() {
        return coach;
    }

    public void setCoach(UserResponse coach) {
        this.coach = coach;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }
}