package com.tenniscourtmanagement.dto.request;

import com.tenniscourtmanagement.model.ERole;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserUpdateRequest {
    @Size(min = 1, max = 50)
    private String firstName;
    
    @Size(min = 1, max = 50)
    private String lastName;
    
    @Email
    private String email;
    
    private String phoneNumber;
    private String profilePictureUrl;
    
    // Address fields
    private String address;
    private String city;
    private String state;
    private String zipCode;
    private String country;
    
    // Notification preferences
    private Boolean emailNotificationsEnabled;
    private Boolean smsNotificationsEnabled;
    
    // Security preferences
    private Boolean twoFactorEnabled;
    
    // Coach-specific fields (nullable for non-coaches)
    private String coachingSpecialty;
    private String coachingCertification;
    private Integer yearsOfExperience;
    private String bio;
    
    // Admin-only fields
    private ERole role;
}