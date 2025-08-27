package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.PaymentProcessRequest;
import com.tenniscourtmanagement.dto.response.PaymentRequestResponse;
import com.tenniscourtmanagement.dto.response.PaymentResponse;
import com.tenniscourtmanagement.dto.response.PaymentStatsResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.*;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final TournamentRepository tournamentRepository;
    private final NotificationService notificationService;
    private final ModelMapper modelMapper;

    // Payment retrieval methods
    
    public Page<PaymentResponse> getAllPayments(Pageable pageable) {
        return paymentRepository.findAll(pageable)
                .map(payment -> modelMapper.map(payment, PaymentResponse.class));
    }

    public Page<PaymentResponse> searchPayments(String query, Pageable pageable) {
        return paymentRepository.searchPayments(query, pageable)
                .map(payment -> modelMapper.map(payment, PaymentResponse.class));
    }

    public PaymentResponse getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new CustomException("Payment not found"));
        return modelMapper.map(payment, PaymentResponse.class);
    }

    public Page<PaymentResponse> getUserPayments(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));
        return paymentRepository.findByUser(user, pageable)
                .map(payment -> modelMapper.map(payment, PaymentResponse.class));
    }

    // Booking payment flow
    @Transactional
    public String processBookingPayment(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new CustomException("Booking not found"));

        validateBookingForPayment(booking);

        Payment payment = createBookingPayment(booking.getPlayer(), booking, "ONLINE");
        updateBookingStatus(booking, BookingStatus.CONFIRMED);

        sendBookingConfirmationNotifications(booking, payment);

        return "Booking payment processed successfully";
    }

    private void validateBookingForPayment(Booking booking) {
        if (booking.getStatus() != BookingStatus.PENDING_PAYMENT) {
            throw new CustomException("Booking is not awaiting payment");
        }
        
        if (booking.getStartTime().isBefore(LocalDateTime.now())) {
            throw new CustomException("Cannot pay for a booking that has already started");
        }
    }

    private void updateBookingStatus(Booking booking, BookingStatus status) {
        booking.setStatus(status);
        bookingRepository.save(booking);
    }

    private void sendBookingConfirmationNotifications(Booking booking, Payment payment) {
        // Notify player
        notificationService.createNotification(
                booking.getPlayer(),
                "Booking Confirmed",
                String.format("Your booking #%d for court %s on %s has been confirmed. Amount paid: $%.2f",
                        booking.getId(),
                        booking.getCourt().getName(),
                        booking.getStartTime(),
                        booking.getTotalCost())
        );

        notificationService.createPaymentNotification(booking.getPlayer(), payment);

        // Notify coach if applicable
        if (booking.getCoach() != null) {
            notificationService.createNotification(
                    booking.getCoach(),
                    "New Booking Assigned",
                    String.format("You have been assigned to a booking on %s at court %s",
                            booking.getStartTime(),
                            booking.getCourt().getName())
            );
        }
    }

    // Tournament payment flow
    @Transactional
    public String processTournamentPayment(Long tournamentId, Long playerId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new CustomException("Tournament not found"));
        User player = userRepository.findById(playerId)
                .orElseThrow(() -> new CustomException("Player not found"));

        validateTournamentRegistration(tournament, player);

        Payment payment = createTournamentPayment(player, tournament, "ONLINE");
        tournament.getParticipants().add(player);
        tournamentRepository.save(tournament);

        sendTournamentConfirmationNotifications(player, tournament, payment);

        return "Tournament payment processed successfully";
    }

    private void validateTournamentRegistration(Tournament tournament, User player) {
        if (tournament.getParticipants().contains(player)) {
            throw new CustomException("Player is already registered for this tournament");
        }
        
        if (tournament.getStartDate().isBefore(LocalDateTime.now())) {
            throw new CustomException("Cannot register for a tournament that has already started");
        }
    }

    private void sendTournamentConfirmationNotifications(User player, Tournament tournament, Payment payment) {
        notificationService.createNotification(
                player,
                "Tournament Registration Confirmed",
                String.format("Your registration for tournament '%s' has been confirmed. Entry fee: $%.2f. Tournament starts: %s",
                        tournament.getName(),
                        tournament.getEntryFee(),
                        tournament.getStartDate())
        );

        notificationService.createPaymentNotification(player, payment);
    }

    // Payment creation methods
    @Transactional
    public Payment createBookingPayment(User user, Booking booking, String paymentMethod) {
        Payment payment = new Payment();
        payment.setUser(user);
        payment.setAmount(booking.getTotalCost());
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaymentMethod(paymentMethod);
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setDescription("Payment for booking #" + booking.getId() + " at " + booking.getCourt().getName());
        payment.setBooking(booking);
        payment.setProcessedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment createTournamentPayment(User user, Tournament tournament, String paymentMethod) {
        Payment payment = new Payment();
        payment.setUser(user);
        payment.setAmount(tournament.getEntryFee());
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaymentMethod(paymentMethod);
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setDescription("Payment for tournament registration: " + tournament.getName());
        payment.setTournament(tournament);
        payment.setProcessedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    // Refund processing
    @Transactional
    public Payment processRefund(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new CustomException("Payment not found"));

        validatePaymentForRefund(payment);

        payment.setStatus(PaymentStatus.REFUNDED);
        payment.setProcessedAt(LocalDateTime.now());

        sendRefundNotification(payment);

        return paymentRepository.save(payment);
    }

    private void validatePaymentForRefund(Payment payment) {
        if (payment.getStatus() != PaymentStatus.COMPLETED) {
            throw new CustomException("Only completed payments can be refunded");
        }
    }

    private void sendRefundNotification(Payment payment) {
        notificationService.createNotification(
                payment.getUser(),
                "Payment Refunded",
                String.format("Your payment of $%.2f for %s has been refunded",
                        payment.getAmount(),
                        payment.getDescription())
        );
    }

    @Transactional
    public void processTournamentRefund(User player, Tournament tournament) {
        paymentRepository.findByUserAndTournamentAndStatus(player, tournament, PaymentStatus.COMPLETED)
                .ifPresent(payment -> {
                    payment.setStatus(PaymentStatus.REFUNDED);
                    payment.setProcessedAt(LocalDateTime.now());
                    paymentRepository.save(payment);

                    notificationService.createNotification(
                            player,
                            "Tournament Refund",
                            String.format("Your payment for tournament '%s' has been refunded", tournament.getName())
                    );
                });
    }

    // Payment request methods
    public PaymentRequestResponse getBookingPaymentRequest(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new CustomException("Booking not found"));

        validateBookingForPaymentRequest(booking);

        return buildPaymentRequest(booking);
    }

    private void validateBookingForPaymentRequest(Booking booking) {
        if (booking.getStatus() != BookingStatus.PENDING_PAYMENT) {
            throw new CustomException("Booking is not awaiting payment");
        }
        
        if (booking.getStartTime().isBefore(LocalDateTime.now())) {
            throw new CustomException("Cannot process payment for a booking that has already started");
        }
    }

    private PaymentRequestResponse buildPaymentRequest(Booking booking) {
        return PaymentRequestResponse.builder()
                .amount(booking.getTotalCost())
                .description("Payment for booking #" + booking.getId() + " at " + booking.getCourt().getName())
                .referenceId(booking.getId().toString())
                .type("BOOKING")
                .build();
    }

    public PaymentRequestResponse getTournamentPaymentRequest(Long tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new CustomException("Tournament not found"));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User player = userRepository.findById(principal.getId())
                .orElseThrow(() -> new CustomException("User not found"));

        validateTournamentForPaymentRequest(tournament, player);

        return buildTournamentPaymentRequest(tournament);
    }

    private void validateTournamentForPaymentRequest(Tournament tournament, User player) {
        if (tournament.getParticipants().contains(player)) {
            throw new CustomException("Player is already registered for this tournament");
        }
        
        if (tournament.getStartDate().isBefore(LocalDateTime.now())) {
            throw new CustomException("Cannot register for a tournament that has already started");
        }
    }

    private PaymentRequestResponse buildTournamentPaymentRequest(Tournament tournament) {
        return PaymentRequestResponse.builder()
                .amount(tournament.getEntryFee())
                .description("Payment for tournament registration: " + tournament.getName())
                .referenceId(tournament.getId().toString())
                .type("TOURNAMENT")
                .build();
    }

    // Stats and utility methods
    public PaymentStatsResponse getPaymentStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();
        LocalDateTime startOfMonth = now.withDayOfMonth(1).toLocalDate().atStartOfDay();

        return PaymentStatsResponse.builder()
                .totalRevenue(paymentRepository.sumAllPayments())
                .todayRevenue(paymentRepository.calculateRevenueForPeriod(startOfDay, now))
                .monthlyRevenue(paymentRepository.calculateRevenueForPeriod(startOfMonth, now))
                .pendingPayments((int) paymentRepository.countByStatus(PaymentStatus.PENDING))
                .completedPayments((int) paymentRepository.countByStatus(PaymentStatus.COMPLETED))
                .refundedPayments((int) paymentRepository.countByStatus(PaymentStatus.REFUNDED))
                .build();
    }

    @Transactional
    public boolean verifyPayment(String paymentId) {
        return paymentRepository.findByTransactionId(paymentId)
                .map(payment -> payment.getStatus() == PaymentStatus.COMPLETED)
                .orElse(false);
    }

    @Transactional
    public Payment initiatePayment(User user, BigDecimal amount) {
        Payment payment = new Payment();
        payment.setUser(user);
        payment.setAmount(amount.doubleValue());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setDescription("Initial payment for booking");
        payment.setProcessedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment updatePayment(Payment payment) {
        return paymentRepository.save(payment);
    }

  @Transactional
public String processRefund(Booking booking) {
    Payment payment = paymentRepository.findByBooking(booking)
            .orElseThrow(() -> new CustomException("Payment not found for this booking"));

    if (payment.getStatus() != PaymentStatus.COMPLETED) {
        throw new CustomException("Only completed payments can be refunded");
    }

    payment.setStatus(PaymentStatus.REFUNDED);
    payment.setProcessedAt(LocalDateTime.now());
    paymentRepository.save(payment);

    // Send refund notification
    notificationService.createNotification(
            booking.getPlayer(),
            "Booking Refund Processed",
            String.format("Your payment of $%.2f for booking #%d has been refunded.",
                    payment.getAmount(),
                    booking.getId())
    );

    return "Booking refund processed successfully";
}

      public void validatePaymentAmount(Long bookingId, double amount) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new CustomException("Booking not found"));
        
        if (Math.abs(booking.getTotalCost() - amount) > 0.01) {
            throw new CustomException("Payment amount does not match booking amount");
        }
    }

    @Transactional
    public String processBookingPayment(Long bookingId, PaymentProcessRequest paymentRequest) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new CustomException("Booking not found"));

        validateBookingForPayment(booking);
        validatePaymentAmount(bookingId, paymentRequest.getAmount());

        // Create payment record
        Payment payment = new Payment();
        payment.setUser(booking.getPlayer());
        payment.setAmount(paymentRequest.getAmount());
        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaymentMethod(paymentRequest.getPaymentMethod());
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setDescription("Payment for booking #" + booking.getId() + " at " + booking.getCourt().getName());
        payment.setBooking(booking);
        payment.setProcessedAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // Update booking status
        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        sendBookingConfirmationNotifications(booking, payment);

        return "Booking payment processed successfully";
    }
    @Transactional
public void sendPaymentReminders() {
    LocalDateTime now = LocalDateTime.now();
    LocalDateTime reminderThreshold = now.plusHours(24); // Remind if booking starts within next 24 hours

    // Find all bookings pending payment and starting within next 24 hours
    var pendingBookings = bookingRepository.findByStatusAndStartTimeBetween(
            BookingStatus.PENDING_PAYMENT, now, reminderThreshold);

    for (Booking booking : pendingBookings) {
        notificationService.createNotification(
                booking.getPlayer(),
                "Payment Reminder",
                String.format("Reminder: Your booking #%d at court %s is scheduled for %s. Please complete the payment to confirm your booking.",
                        booking.getId(),
                        booking.getCourt().getName(),
                        booking.getStartTime())
        );
    }
}

    
}