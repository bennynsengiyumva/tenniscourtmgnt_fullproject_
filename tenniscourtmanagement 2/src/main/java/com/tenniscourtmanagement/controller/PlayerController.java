package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.BookingCreateRequest;
import com.tenniscourtmanagement.dto.request.UserProfileUpdateRequest;
import com.tenniscourtmanagement.dto.response.*;
import com.tenniscourtmanagement.model.Feedback;

import com.tenniscourtmanagement.service.*;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import com.tenniscourtmanagement.security.UserPrincipal;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/player")
@RequiredArgsConstructor
public class PlayerController {
    
    private final BookingService bookingService;
    private final CourtService courtService;
    private final TournamentService tournamentService;
    private final PaymentService paymentService;
    private final FeedbackService feedbackService;
    private final NotificationService notificationService;
    private final UserService userService;
    
    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getCurrentUser() {
        return ResponseEntity.ok(userService.getCurrentUser());
    }
  // PlayerController.java
@PutMapping("/users/{userId}/profile")
public ResponseEntity<UserResponse> updateProfile(
        @PathVariable Long userId,
        @Valid @RequestBody UserProfileUpdateRequest updateRequest) {
    
    userService.verifyUserOwnership(userId);
    UserResponse updatedUser = userService.updateUserProfile(userId, updateRequest);
    return ResponseEntity.ok(updatedUser);
}
@PutMapping("/profile")
public ResponseEntity<UserResponse> updateCurrentUserProfile(
        @Valid @RequestBody UserProfileUpdateRequest updateRequest) {
    
    UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
        .getAuthentication().getPrincipal();
    Long userId = principal.getId();

    userService.verifyUserOwnership(userId); // Optional if userId is from the context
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
    
    @GetMapping("/courts/available")
    public ResponseEntity<List<CourtResponse>> findAvailableCourts(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok(courtService.findAvailableCourts(
                LocalDateTime.parse(startTime), LocalDateTime.parse(endTime)));
    }
    
    @PostMapping("/bookings")
    public ResponseEntity<BookingResponse> createBooking(@RequestBody BookingCreateRequest bookingRequest) {
        return ResponseEntity.ok(bookingService.createBooking(bookingRequest));
    }
    
    @GetMapping("/bookings")
    public ResponseEntity<Page<BookingResponse>> getMyBookings(Pageable pageable) {
        return ResponseEntity.ok(bookingService.getUserBookings(
                userService.getCurrentUser().getId(), pageable));
    }
    
    @PutMapping("/bookings/{id}")
    public ResponseEntity<BookingResponse> updateBooking(
            @PathVariable Long id,
            @RequestBody BookingCreateRequest bookingRequest) {
        return ResponseEntity.ok(bookingService.updateBooking(id, bookingRequest));
    }
    
    @PostMapping("/bookings/{id}/cancel")
    public ResponseEntity<String> cancelBooking(
            @PathVariable Long id,
            @RequestParam String reason) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, reason));
    }
       @GetMapping("/tournaments/upcoming")
    public ResponseEntity<Page<TournamentResponse>> getUpcomingTournaments(Pageable pageable) {
        return ResponseEntity.ok(tournamentService.getUpcomingTournaments(pageable));
    }
    
    // Replace the old registerForTournament method with this one
    @PostMapping("/tournaments/{id}/register")
    public ResponseEntity<String> registerForTournament(@PathVariable Long id) {
        return ResponseEntity.ok(tournamentService.registerForTournament(id));
    } @PostMapping("/tournaments/{id}/cancel")
    public ResponseEntity<String> cancelTournamentRegistration(@PathVariable Long id) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext()
            .getAuthentication().getPrincipal();
        return ResponseEntity.ok(tournamentService.cancelRegistration(id, principal.getId()));
    }
    
    @GetMapping("/tournaments/{id}/participants")
    public ResponseEntity<List<UserResponse>> getTournamentParticipants(@PathVariable Long id) {
        return ResponseEntity.ok(tournamentService.getTournamentParticipants(id));
    }
    
    
    
    @PostMapping("/feedback")
    public ResponseEntity<FeedbackResponse> createFeedback(@RequestBody Feedback feedback) {
        return ResponseEntity.ok(feedbackService.createFeedback(feedback));
    }
    
    @GetMapping("/feedback")
    public ResponseEntity<Page<FeedbackResponse>> getMyFeedback(Pageable pageable) {
        return ResponseEntity.ok(feedbackService.getUserFeedback(
                userService.getCurrentUser().getId(), pageable));
    }
    
    @GetMapping("/payments")
    public ResponseEntity<Page<PaymentResponse>> getMyPayments(Pageable pageable) {
        return ResponseEntity.ok(paymentService.getUserPayments(
                userService.getCurrentUser().getId(), pageable));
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
    
    @GetMapping("/coaches")
    public ResponseEntity<List<UserResponse>> getAllCoaches() {
        return ResponseEntity.ok(userService.getAllCoaches());
    }
    
    
}