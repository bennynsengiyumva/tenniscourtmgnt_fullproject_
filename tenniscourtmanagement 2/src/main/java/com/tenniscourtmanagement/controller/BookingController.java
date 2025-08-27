package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.response.BookingResponse;
import com.tenniscourtmanagement.dto.response.CourtResponse;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.service.BookingService;
import com.tenniscourtmanagement.service.CourtService;
import com.tenniscourtmanagement.service.PaymentService;
import com.tenniscourtmanagement.service.UserService;

import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.tenniscourtmanagement.dto.request.BookingCreateRequest;

@RestController
@RequestMapping("/api/public/bookings")
@RequiredArgsConstructor
public class BookingController {
    
    private final BookingService bookingService;
    private final CourtService courtService;
        private final PaymentService paymentService;

    private final UserService userService;
    
    @GetMapping
    public ResponseEntity<Page<BookingResponse>> getAllBookings(Pageable pageable) {
        return ResponseEntity.ok(bookingService.getAllBookings(pageable));
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<BookingResponse>> searchBookings(
            @RequestParam String query, 
            Pageable pageable) {
        return ResponseEntity.ok(bookingService.searchBookings(query, pageable));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getBookingById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingById(id));
    }
    
    @GetMapping("/date-range")
    public ResponseEntity<List<BookingResponse>> getBookingsByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        return ResponseEntity.ok(bookingService.getBookingsByDateRange(
                LocalDateTime.parse(startDate), LocalDateTime.parse(endDate)));
    }
    
    @GetMapping("/available-courts")
    public ResponseEntity<List<CourtResponse>> getAvailableCourts(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok(courtService.findAvailableCourts(
                LocalDateTime.parse(startTime), LocalDateTime.parse(endTime)));
    }
    
    @GetMapping("/available-coaches")
    public ResponseEntity<List<UserResponse>> getAvailableCoaches(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok(userService.getAvailableCoaches(
                LocalDateTime.parse(startTime), LocalDateTime.parse(endTime)));
    }
    
    
      @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @RequestBody BookingCreateRequest bookingRequest) {
        BookingResponse response = bookingService.createBooking(bookingRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{bookingId}/pay")
    public ResponseEntity<String> processPayment(@PathVariable Long bookingId) {
        String result = paymentService.processBookingPayment(bookingId);
        return ResponseEntity.ok(result);
    }
}