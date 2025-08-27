package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.BookingCreateRequest;
import com.tenniscourtmanagement.dto.response.*;
import com.tenniscourtmanagement.service.*;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/receptionist")
@RequiredArgsConstructor
public class ReceptionistController {
    private final UserService userService;
    private final CourtService courtService;
    private final BookingService bookingService;
    private final TournamentService tournamentService;

   

    // Add more endpoints here if needed (e.g., list receptionists, delete receptionist, etc.)

   
 @PostMapping("/createbookings")
    public ResponseEntity<BookingResponse> createBookingAsReceptionist(
            @Valid @RequestBody BookingCreateRequest bookingRequest) {
        BookingResponse response = bookingService.createBookingAsReceptionist(bookingRequest);
        return ResponseEntity.ok(response);
    }

    // Coach Management
    @GetMapping("/coaches/active")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<UserResponse>> getAllActiveCoaches() {
        return ResponseEntity.ok(userService.getAllActiveCoaches());
    }

    @GetMapping("/coaches/on-leave")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<UserResponse>> getCoachesOnLeave() {
        return ResponseEntity.ok(userService.getCoachesOnLeave());
    }

    @GetMapping("/coaches/available")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<UserResponse>> getAvailableCoaches(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok(userService.getAvailableCoaches(
                LocalDateTime.parse(startTime),
                LocalDateTime.parse(endTime))
        );
    }

    // Court Management
    @GetMapping("/courts/available")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<CourtResponse>> getAvailableCourts(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok(courtService.findAvailableCourts(
                LocalDateTime.parse(startTime),
                LocalDateTime.parse(endTime))
        );
    }

    @GetMapping("/courts/active")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<CourtResponse>> getAllActiveCourts() {
        return ResponseEntity.ok(courtService.getAllActiveCourts());
    }

    // Booking Management
    @GetMapping("/bookings")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<Page<BookingResponse>> getAllBookings(Pageable pageable) {
        return ResponseEntity.ok(bookingService.getAllBookings(pageable));
    }

    @GetMapping("/bookings/date-range")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<BookingResponse>> getBookingsByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        return ResponseEntity.ok(bookingService.getBookingsByDateRange(
                LocalDateTime.parse(startDate),
                LocalDateTime.parse(endDate))
        );
    }

    // Tournament Management
    @GetMapping("/tournaments/upcoming")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<Page<TournamentResponse>> getUpcomingTournaments(Pageable pageable) {
        return ResponseEntity.ok(tournamentService.getUpcomingTournaments(pageable));
    }

    @GetMapping("/tournaments/{id}/participants")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<List<UserResponse>> getTournamentParticipants(@PathVariable Long id) {
        return ResponseEntity.ok(tournamentService.getTournamentParticipants(id));
    }
    @PostMapping("/bookings")
@PreAuthorize("hasRole('RECEPTIONIST')")
public ResponseEntity<BookingResponse> createBooking(@RequestBody BookingCreateRequest request) {
    return ResponseEntity.ok(bookingService.createBookingAsReceptionist(request));
}
@GetMapping("/me")
public ResponseEntity<UserResponse> getMyProfile() {
    return ResponseEntity.ok(userService.getCurrentUser());
}



}