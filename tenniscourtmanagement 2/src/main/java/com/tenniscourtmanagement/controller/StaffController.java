package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.BookingCreateRequest;
import com.tenniscourtmanagement.dto.request.UserProfileUpdateRequest;

import com.tenniscourtmanagement.dto.response.*;
import com.tenniscourtmanagement.model.Court;
import com.tenniscourtmanagement.service.*;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
public class StaffController {
    
    private final BookingService bookingService;
    private final CourtService courtService;
    private final UserService userService;
    private final NotificationService notificationService;
    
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
    
    @GetMapping("/courts")
    public ResponseEntity<Page<CourtResponse>> getAllCourts(Pageable pageable) {
        return ResponseEntity.ok(courtService.getAllCourts(pageable));
    }
    
    @PostMapping("/courts/{id}/maintenance")
    public ResponseEntity<CourtResponse> updateMaintenance(
            @PathVariable Long id,
            @RequestParam String notes,
            @RequestParam String nextMaintenanceDate) {
        Court courtDetails = new Court();
        courtDetails.setMaintenanceNotes(notes);
        courtDetails.setNextMaintenanceDate(LocalDateTime.parse(nextMaintenanceDate));
        return ResponseEntity.ok(courtService.updateCourt(id, courtDetails));
    }
    
    @PostMapping("/courts/{id}/toggle-status")
    public ResponseEntity<String> toggleCourtStatus(@PathVariable Long id) {
        return ResponseEntity.ok(courtService.toggleCourtStatus(id));
    }
    
    @GetMapping("/bookings")
    public ResponseEntity<Page<BookingResponse>> getAllBookings(Pageable pageable) {
        return ResponseEntity.ok(bookingService.getAllBookings(pageable));
    }
    
    @PostMapping("/bookings/{id}/cancel")
    public ResponseEntity<String> cancelBooking(
            @PathVariable Long id,
            @RequestParam String reason) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, reason));
    }
    
    @PostMapping("/bookings/emergency")
    public ResponseEntity<BookingResponse> createEmergencyBooking(@RequestBody BookingCreateRequest request) {
        // Implementation would bypass some checks for emergency bookings
        return ResponseEntity.ok(bookingService.createBooking(request));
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
    @PutMapping("/profile")
public ResponseEntity<UserResponse> updateCurrentUserProfile(
        @Valid @RequestBody UserProfileUpdateRequest updateRequest) {
    
    Long currentUserId = userService.getCurrentUser().getId();
    UserResponse updatedUser = userService.updateUserProfile(currentUserId, updateRequest);
    return ResponseEntity.ok(updatedUser);
}

}