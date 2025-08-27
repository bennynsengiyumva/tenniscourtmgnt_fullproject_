package com.tenniscourtmanagement.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UserProfileUpdateRequest {
    
    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 50, message = "First name must be between 2 and 50 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 50, message = "Last name must be between 2 and 50 characters")
    private String lastName;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[+]?[(]?[0-9]{1,4}[)]?[-\\s.]?[0-9]{1,4}[-\\s.]?[0-9]{1,9}$", 
             message = "Invalid phone number format")
    private String phoneNumber;

    @Size(max = 255, message = "Profile picture URL too long")
    private String profilePictureUrl;

    @Size(max = 100, message = "Address too long")
    private String address;

    @Size(max = 50, message = "City name too long")
    private String city;

    @Size(max = 50, message = "State name too long")
    private String state;

    @Size(max = 20, message = "Zip code too long")
    private String zipCode;

    @Size(max = 50, message = "Country name too long")
    private String country;

    @Size(max = 20, message = "Skill level description too long")
    private String skillLevel;

    @Size(max = 50, message = "Specialty description too long")
    private String coachingSpecialty;

    @Size(max = 100, message = "Certification description too long")
    private String coachingCertification;

    @Min(value = 0, message = "Years of experience cannot be negative")
    @Max(value = 70, message = "Years of experience cannot exceed 70")
    private Integer yearsOfExperience;

    @DecimalMin(value = "0.0", message = "Hourly rate cannot be negative")
    @Digits(integer = 4, fraction = 2, message = "Invalid hourly rate format")
    private Double hourlyRate;

    @Size(max = 500, message = "Bio cannot exceed 500 characters")
    private String bio;
}