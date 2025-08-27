package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.CourtCreateRequest;
import com.tenniscourtmanagement.dto.request.RegisterRequest;
import com.tenniscourtmanagement.dto.request.TournamentCreateRequest;
import com.tenniscourtmanagement.dto.request.UserProfileUpdateRequest;
import com.tenniscourtmanagement.dto.response.CourtResponse;
import com.tenniscourtmanagement.dto.response.PaymentResponse;
import com.tenniscourtmanagement.dto.response.PaymentStatsResponse;
import com.tenniscourtmanagement.dto.response.TournamentResponse;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.model.Court;
import com.tenniscourtmanagement.service.AuthService;
import com.tenniscourtmanagement.service.CourtService;
import com.tenniscourtmanagement.service.PaymentService;
import com.tenniscourtmanagement.service.TournamentService;
import com.tenniscourtmanagement.service.UserService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;
    private final CourtService courtService;
    private final ModelMapper modelMapper;
    private final TournamentService tournamentService;
    private final AuthService authService;
    private final PaymentService paymentService;

    // --- USER MANAGEMENT ---

    @GetMapping("/users")
    public ResponseEntity<Page<UserResponse>> getAllUsers(Pageable pageable) {
        return ResponseEntity.ok(userService.getAllUsers(pageable));
    }

    @GetMapping("/users/search")
    public ResponseEntity<Page<UserResponse>> searchUsers(@RequestParam String query, Pageable pageable) {
        return ResponseEntity.ok(userService.searchUsers(query, pageable));
    }

    @PostMapping("/coaches")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> createCoach(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.createCoach(request));
    }

  

    @PutMapping("/users/{userId}/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @PathVariable Long userId,
            @Valid @RequestBody UserProfileUpdateRequest updateRequest) {
        userService.verifyUserOwnership(userId);
        return ResponseEntity.ok(userService.updateUserProfile(userId, updateRequest));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("User deleted successfully");
    }

    @PostMapping("/users/{id}/toggle-two-factor")
    public ResponseEntity<String> toggleTwoFactorAuth(@PathVariable Long id) {
        return ResponseEntity.ok(userService.toggleTwoFactorAuth(id));
    }

    // --- COURT MANAGEMENT ---

    @PostMapping("/courts")
    public ResponseEntity<CourtResponse> createCourt(@Valid @RequestBody CourtCreateRequest courtRequest) {
        Court court = modelMapper.map(courtRequest, Court.class);
        return ResponseEntity.ok(courtService.createCourt(court));
    }

    // --- TOURNAMENT MANAGEMENT ---

    @PostMapping("/tournaments")
    public ResponseEntity<TournamentResponse> createTournament(
            @Valid @RequestBody TournamentCreateRequest request) {
        return ResponseEntity.ok(tournamentService.createTournament(request));
    }

    // --- DASHBOARD STATS ---

    @GetMapping("/dashboard/stats")
    public ResponseEntity<DashboardStats> getDashboardStats() {
        return ResponseEntity.ok(userService.getDashboardStats());
    }

    public static class DashboardStats {
        public long totalUsers;
        public long totalCoaches;
        public long totalBookings;
        public long totalPlayers;

        public long totalCourts;
        public long activeCourts;
        public long courtsNeedingMaintenance;
        public long totalRevenue;
        public long pendingPayments;
        public long completedPayments;
    }

    // --- PAYMENT MANAGEMENT ---

    @GetMapping("/payments")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<PaymentResponse>> getAllPayments(Pageable pageable) {
        return ResponseEntity.ok(paymentService.getAllPayments(pageable));
    }

    @GetMapping("/payments/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<PaymentResponse>> searchPayments(@RequestParam String query, Pageable pageable) {
        return ResponseEntity.ok(paymentService.searchPayments(query, pageable));
    }

    @GetMapping("/payments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaymentResponse> getPaymentById(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getPaymentById(id));
    }

    @GetMapping("/payments/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaymentStatsResponse> getPaymentStats() {
        return ResponseEntity.ok(paymentService.getPaymentStats());
    }
    @PostMapping("/coaches/{id}/approve")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<String> approveCoach(@PathVariable Long id) {
    userService.approveCoach(id);
    return ResponseEntity.ok("Coach approved successfully.");
}
@PostMapping("/payments/send-reminders")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<String> sendPaymentReminders() {
    paymentService.sendPaymentReminders(); // call your service method to send reminders
    return ResponseEntity.ok("Payment reminders sent successfully.");
}

// Add new staff creation endpoints
@PostMapping("/staff/hr")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<String> createHrStaff(@Valid @RequestBody RegisterRequest request) {
    return ResponseEntity.ok(authService.createHrStaff(request));
}

@PostMapping("/staff/scheduling")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<String> createSchedulingStaff(@Valid @RequestBody RegisterRequest request) {
    return ResponseEntity.ok(authService.createSchedulingStaff(request));
}

@PostMapping("/staff/operations")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<String> createOperationsManager(@Valid @RequestBody RegisterRequest request) {
    return ResponseEntity.ok(authService.createOperationsManager(request));
}
@PostMapping("/receptionists")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<String> createReceptionist(@Valid @RequestBody RegisterRequest request) {
    String result = userService.createReceptionist(request);
    return new ResponseEntity<>(result, HttpStatus.CREATED);
}

}
