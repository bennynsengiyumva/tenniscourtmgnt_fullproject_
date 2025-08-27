package com.example.tennis.dto.response;

import com.example.tennis.model.ERole;
import lombok.Data;
import java.util.Set;

@Data
public class UserResponse {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private Set<ERole> roles;
    private String profilePictureUrl;
    private String address;
    private String city;
    private String state;
    private String zipCode;
    private String country;
    private String skillLevel;
    private String coachingSpecialty;
    private String coachingCertification;
    private Integer yearsOfExperience;
    private String bio;
    private boolean twoFactorEnabled;
    private Double hourlyRate; // Added for coaches
    private Boolean approved; // Added for coaches
}
