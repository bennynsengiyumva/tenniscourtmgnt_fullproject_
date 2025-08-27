package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.UserProfileUpdateRequest;
import com.tenniscourtmanagement.dto.response.*;
import com.tenniscourtmanagement.service.*;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coach")
@RequiredArgsConstructor
public class CoachController {
    
    private final BookingService bookingService;
    private final FeedbackService feedbackService;
    private final NotificationService notificationService;
    private final UserService userService;
    
    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getCurrentUser() {
        return ResponseEntity.ok(userService.getCurrentUser());
    }
    
    @PutMapping("/users/{userId}/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @PathVariable Long userId,
            @Valid @RequestBody UserProfileUpdateRequest updateRequest) {
        
        userService.verifyUserOwnership(userId);
        UserResponse updatedUser = userService.updateUserProfile(userId, updateRequest);
        return ResponseEntity.ok(updatedUser);
    }
    
    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(
            @RequestParam String currentPassword,
            @RequestParam String newPassword) {
        return ResponseEntity.ok(userService.changePassword(
                userService.getCurrentUser().getId(), currentPassword, newPassword));
    }
    
    @GetMapping("/bookings")
    public ResponseEntity<Page<BookingResponse>> getMyBookings(Pageable pageable) {
        return ResponseEntity.ok(bookingService.getCoachBookings(
                userService.getCurrentUser().getId(), pageable));
    }
    
    @PostMapping("/bookings/{id}/complete")
    public ResponseEntity<String> completeBooking(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.completeBooking(id));
    }
    
    @GetMapping("/feedback")
    public ResponseEntity<Page<FeedbackResponse>> getMyFeedback(Pageable pageable) {
        return ResponseEntity.ok(feedbackService.getCoachFeedback(
                userService.getCurrentUser().getId(), pageable));
    }
    
    @GetMapping("/rating")
    public ResponseEntity<Double> getMyAverageRating() {
        return ResponseEntity.ok(feedbackService.getCoachAverageRating(
                userService.getCurrentUser().getId()));
    }
    
    @GetMapping("/notifications")
    public ResponseEntity<Page<NotificationResponse>> getMyNotifications(Pageable pageable) {
        return ResponseEntity.ok(notificationService.getUserNotifications(
                userService.getCurrentUser().getId(), pageable));
    }
    
    @PostMapping("/notifications/{id}/mark-read")
    public ResponseEntity<String> markNotificationAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markNotificationAsRead(id));
    }
    
    @PostMapping("/availability")
    public ResponseEntity<String> setAvailability(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok("Availability set successfully");
    }
    @PutMapping("/profile")
public ResponseEntity<UserResponse> updateCurrentCoachProfile(
        @Valid @RequestBody UserProfileUpdateRequest updateRequest) {

    Long currentUserId = userService.getCurrentUser().getId();
    UserResponse updatedUser = userService.updateUserProfile(currentUserId, updateRequest);
    return ResponseEntity.ok(updatedUser);
}

}