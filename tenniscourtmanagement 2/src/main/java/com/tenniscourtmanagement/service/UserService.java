package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.controller.AdminController.DashboardStats;
import com.tenniscourtmanagement.dto.request.CoachApplicationRequest;
import com.tenniscourtmanagement.dto.request.RegisterRequest;
import com.tenniscourtmanagement.dto.request.UserProfileUpdateRequest;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.exception.ResourceNotFoundException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.BookingRepository;
import com.tenniscourtmanagement.repository.CourtRepository;
import com.tenniscourtmanagement.repository.PaymentRepository;
import com.tenniscourtmanagement.repository.RoleRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import com.tenniscourtmanagement.repository.CoachApplicationRepository;

import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final CourtRepository courtRepository; 
    private final ModelMapper modelMapper;
    private final PasswordEncoder passwordEncoder;
    private final CoachApplicationRepository coachApplicationRepository;

    public UserResponse getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();

        User user = userRepository.findByIdWithRoles(principal.getId())
                .orElseThrow(() -> new CustomException("User not found"));

        return convertToUserResponse(user);
    }

    public Page<UserResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAllWithRoles(pageable)
                .map(this::convertToUserResponse);
    }

    @Transactional
    public User createAdmin(User userRequest) {
        validateEmailUniqueness(userRequest.getEmail());

        Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN)
                .orElseThrow(() -> new CustomException("Admin role not found"));

        userRequest.setPassword(passwordEncoder.encode(userRequest.getPassword()));
        userRequest.setRoles(Set.of(adminRole));
        userRequest.setEnabled(true);

        return userRepository.save(userRequest);
    }

    @Transactional
    public UserResponse createCoach(User coachRequest) {
        validateEmailUniqueness(coachRequest.getEmail());

        coachRequest.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        assignRoleAndEnableUser(coachRequest, ERole.ROLE_COACH);

        return convertToUserResponse(userRepository.save(coachRequest));
    }

    @Transactional
    public UserResponse registerPlayer(User playerRequest) {
        validateEmailUniqueness(playerRequest.getEmail());

        playerRequest.setPassword(passwordEncoder.encode(playerRequest.getPassword()));
        assignRoleAndEnableUser(playerRequest, ERole.ROLE_PLAYER);

        return convertToUserResponse(userRepository.save(playerRequest));
    }

    public Page<UserResponse> searchUsers(String query, Pageable pageable) {
        List<User> users = userRepository.searchUsersWithRoles(query);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), users.size());
        List<UserResponse> content = users.subList(start, end).stream()
                .map(this::convertToUserResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(content, pageable, users.size());
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findByIdWithRoles(id)
                .orElseThrow(() -> new CustomException("User not found"));

        return convertToUserResponse(user);
    }

    @Transactional
    public String deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new CustomException("User not found"));

        userRepository.delete(user);
        return "User deleted successfully";
    }

    @Transactional
    public String toggleTwoFactorAuth(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new CustomException("User not found"));

        user.setTwoFactorEnabled(!user.isTwoFactorEnabled());
        userRepository.save(user);

        return user.isTwoFactorEnabled()
                ? "Two-factor authentication enabled"
                : "Two-factor authentication disabled";
    }

    @Transactional
    public String changePassword(Long id, String currentPassword, String newPassword) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new CustomException("User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new CustomException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        return "Password changed successfully";
    }

    public List<UserResponse> getAllCoaches() {
        return userRepository.findByRole(ERole.ROLE_COACH).stream()
                .map(this::convertToUserResponse)
                .collect(Collectors.toList());
    }

    public List<UserResponse> getAllPlayers() {
        return userRepository.findByRole(ERole.ROLE_PLAYER).stream()
                .map(this::convertToUserResponse)
                .collect(Collectors.toList());
    }

    public DashboardStats getDashboardStats() {
        DashboardStats stats = new DashboardStats();
        stats.totalUsers = userRepository.count();
        stats.totalCoaches = userRepository.countByRoles_Name(ERole.ROLE_COACH);
        stats.totalPlayers = userRepository.countByRoles_Name(ERole.ROLE_PLAYER);
        stats.totalBookings = bookingRepository.count();
        
        // Court statistics
        stats.totalCourts = courtRepository.count();
        stats.activeCourts = courtRepository.countByIsActive(true);
        stats.courtsNeedingMaintenance = courtRepository.countByNextMaintenanceDateBefore(LocalDateTime.now());
        
        // Payment statistics
        Double totalRevenue = paymentRepository.sumAllPayments();
        stats.totalRevenue = totalRevenue != null ? totalRevenue.longValue() : 0L;
        
        // Add new payment status statistics
        stats.pendingPayments = paymentRepository.countByStatus(PaymentStatus.PENDING);
        stats.completedPayments = paymentRepository.countByStatus(PaymentStatus.COMPLETED);
        
        return stats;
    }

    // --- Utility methods ---
    private void validateEmailUniqueness(String email) {
        if (userRepository.existsByEmail(email)) {
            throw new CustomException("Email is already in use");
        }
    }

    private void assignRoleAndEnableUser(User user, ERole roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new CustomException(roleName.name() + " role not found"));

        user.setRoles(Set.of(role));
        user.setEnabled(true);
    }

    private UserResponse convertToUserResponse(User user) {
        UserResponse response = modelMapper.map(user, UserResponse.class);
        response.setRoles(user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet()));
        return response;
    }

    public List<UserResponse> getAvailableCoaches(LocalDateTime startTime, LocalDateTime endTime) {
        List<User> coaches = userRepository.findByRoles_Name(ERole.ROLE_COACH);
        
        return coaches.stream()
                .filter(coach -> bookingRepository.isCoachAvailable(
                        coach.getId(), 
                        startTime, 
                        endTime))
                .map(this::convertToUserResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserResponse updateUserProfile(Long userId, UserProfileUpdateRequest updateRequest) {
        User existingUser = userRepository.findByIdWithRoles(userId)
                .orElseThrow(() -> new CustomException("User not found"));

        // Basic info updates
        if (updateRequest.getFirstName() != null) {
            existingUser.setFirstName(updateRequest.getFirstName());
        }
        if (updateRequest.getLastName() != null) {
            existingUser.setLastName(updateRequest.getLastName());
        }
        if (updateRequest.getPhoneNumber() != null) {
            if (!existingUser.getPhoneNumber().equals(updateRequest.getPhoneNumber())){
                if (userRepository.existsByPhoneNumber(updateRequest.getPhoneNumber())) {
                    throw new CustomException("Phone number already in use");
                }
                existingUser.setPhoneNumber(updateRequest.getPhoneNumber());
            }
        }

        // Contact info updates
        if (updateRequest.getAddress() != null) {
            existingUser.setAddress(updateRequest.getAddress());
        }
        if (updateRequest.getCity() != null) {
            existingUser.setCity(updateRequest.getCity());
        }
        if (updateRequest.getState() != null) {
            existingUser.setState(updateRequest.getState());
        }
        if (updateRequest.getZipCode() != null) {
            existingUser.setZipCode(updateRequest.getZipCode());
        }
        if (updateRequest.getCountry() != null) {
            existingUser.setCountry(updateRequest.getCountry());
        }

        // Profile media
        if (updateRequest.getProfilePictureUrl() != null) {
            existingUser.setProfilePictureUrl(updateRequest.getProfilePictureUrl());
        }

        // Player-specific updates
        if (updateRequest.getSkillLevel() != null && 
            existingUser.getRoles().stream().anyMatch(r -> r.getName() == ERole.ROLE_PLAYER)) {
            existingUser.setSkillLevel(updateRequest.getSkillLevel());
        }

        // Coach-specific updates
        if (existingUser.getRoles().stream().anyMatch(r -> r.getName() == ERole.ROLE_COACH)) {
            if (updateRequest.getCoachingSpecialty() != null) {
                existingUser.setCoachingSpecialty(updateRequest.getCoachingSpecialty());
            }
            if (updateRequest.getCoachingCertification() != null) {
                existingUser.setCoachingCertification(updateRequest.getCoachingCertification());
            }
            if (updateRequest.getYearsOfExperience() != null) {
                existingUser.setYearsOfExperience(updateRequest.getYearsOfExperience());
            }
            if (updateRequest.getHourlyRate() != null) {
                existingUser.setHourlyRate(updateRequest.getHourlyRate());
            }
        }

        // Bio update (available for all users)
        if (updateRequest.getBio() != null) {
            existingUser.setBio(updateRequest.getBio());
        }

        User updatedUser = userRepository.save(existingUser);
        return convertToUserResponse(updatedUser);
    }

    public void verifyUserOwnership(Long userId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();

        if (!principal.getId().equals(userId)) {
            throw new CustomException("You are not authorized to update this profile");
        }
    }

    @Transactional
    public void approveCoach(Long coachId) {
        User user = userRepository.findById(coachId)
            .orElseThrow(() -> new ResourceNotFoundException("Coach not found with ID: " + coachId));

        boolean isCoach = user.getRoles().stream()
            .anyMatch(role -> role.getName().equals(ERole.ROLE_COACH));

        if (!isCoach) {
            throw new IllegalArgumentException("User is not a coach.");
        }

        // Set coach as approved
        user.setApproved(Boolean.TRUE);
        user.setApprovalDate(LocalDateTime.now());
        userRepository.save(user);
    }

    public User getUserEntityById(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new CustomException("User not found"));
    }

    @Transactional
    public String createReceptionist(RegisterRequest request) {
        // Check if email already exists
        validateEmailUniqueness(request.getEmail());

        // Map DTO to entity and encode password
        User user = modelMapper.map(request, User.class);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setEnabled(true); // Enable the account

        // Assign receptionist role
        Role receptionistRole = roleRepository.findByName(ERole.ROLE_RECEPTIONIST)
                .orElseThrow(() -> new CustomException("Receptionist Role not found"));

        user.setRoles(Set.of(receptionistRole));

        // Save user
        userRepository.save(user);

        return "Receptionist account created successfully";
    }

    public List<CoachApplication> getPendingApplications() {
        return coachApplicationRepository.findByStatus(CoachApplication.ApplicationStatus.PENDING);
    }

    public List<CoachApplication> getApplicationsProcessedByReceptionist(Long receptionistId) {
        User receptionist = userRepository.findById(receptionistId)
            .orElseThrow(() -> new CustomException("Receptionist not found"));

        return coachApplicationRepository.findByReceivedBy(receptionist);
    }

    public List<UserResponse> getAllActiveCoaches() {
        return userRepository.findByRoles_Name(ERole.ROLE_COACH).stream()
                .filter(user -> user.isApproved() != null && user.isApproved())
                .map(this::convertToUserResponse)
                .collect(Collectors.toList());
    }

    public List<UserResponse> getCoachesOnLeave() {
        // This would require integration with the LeaveService
        // For now, returning empty list - implement this based on your leave management system
        return Collections.emptyList();
    }

    @Transactional
    public CoachApplication submitCoachApplication(Long playerId, CoachApplicationRequest request) {
        User player = userRepository.findById(playerId)
                .orElseThrow(() -> new CustomException("Player not found"));

        CoachApplication application = new CoachApplication();
        application.setPlayer(player);
        application.setCertification(request.getCertification());
        application.setExperience(request.getExperience());
        application.setStatus(CoachApplication.ApplicationStatus.PENDING);
        application.setCreatedAt(LocalDateTime.now());

        // documentUrls could be added later if you handle file uploads separately

        return coachApplicationRepository.save(application);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException("User not found with email: " + email));
    }

    public UserResponse getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new CustomException("No authenticated user found");
        }
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findByIdWithRoles(principal.getId())
                .orElseThrow(() -> new CustomException("User not found"));
        return convertToUserResponse(user);
    }
}