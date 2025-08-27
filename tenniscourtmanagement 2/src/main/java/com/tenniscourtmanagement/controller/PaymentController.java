package com.tenniscourtmanagement.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.tenniscourtmanagement.dto.request.PaymentProcessRequest;
import com.tenniscourtmanagement.dto.response.PaymentRequestResponse;
import com.tenniscourtmanagement.security.UserPrincipal;


import com.tenniscourtmanagement.service.PaymentService;


@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService paymentService;
    

    
   @PostMapping("/tournament/{tournamentId}")
public ResponseEntity<String> processTournamentPayment(@PathVariable Long tournamentId) {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    Object principal = auth.getPrincipal();

    Long userId;
    if (principal instanceof UserPrincipal) {
        userId = ((UserPrincipal) principal).getId();
    } else {
        throw new IllegalStateException("Authentication principal is not of expected type");
    }

    return ResponseEntity.ok(paymentService.processTournamentPayment(tournamentId, userId));
}


    @GetMapping("/tournament/{tournamentId}/request")
    public ResponseEntity<PaymentRequestResponse> getTournamentPaymentRequest(@PathVariable Long tournamentId) {
        return ResponseEntity.ok(paymentService.getTournamentPaymentRequest(tournamentId));
    
    }
    @GetMapping("/booking/{bookingId}/request")
    public ResponseEntity<PaymentRequestResponse> getBookingPaymentRequest(@PathVariable Long bookingId) {
        return ResponseEntity.ok(paymentService.getBookingPaymentRequest(bookingId));
    }
    @PostMapping("/booking/{bookingId}")
public ResponseEntity<String> processBookingPayment(
        @PathVariable Long bookingId,
        @RequestBody PaymentProcessRequest paymentRequest) {
    return ResponseEntity.ok(paymentService.processBookingPayment(bookingId, paymentRequest));
}

}
