package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Booking;
import com.tenniscourtmanagement.model.Payment;
import com.tenniscourtmanagement.model.PaymentStatus;
import com.tenniscourtmanagement.model.Tournament;
import com.tenniscourtmanagement.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Page<Payment> findByUser(User user, Pageable pageable);
    
    @Query("SELECT p FROM Payment p WHERE " +
            "p.status = :status AND " +
            "p.processedAt BETWEEN :startDate AND :endDate")
    Page<Payment> findPaymentsByStatusAndDateRange(
            @Param("status") PaymentStatus status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);
    
    @Query("SELECT p FROM Payment p WHERE " +
            "LOWER(p.user.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.user.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.transactionId) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Payment> searchPayments(@Param("query") String query, Pageable pageable);
    
    Optional<Payment> findByUserAndTournamentAndStatus(User user, Tournament tournament, PaymentStatus status);
    
    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p " +
           "WHERE p.status = 'COMPLETED' AND p.processedAt BETWEEN :startDate AND :endDate")
    Double calculateRevenueForPeriod(@Param("startDate") LocalDateTime startDate, 
                                   @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p")
    Double sumAllPayments();
    
    Page<Payment> findByStatusAndProcessedAtBetween(PaymentStatus status, 
                                                  LocalDateTime startDate, 
                                                  LocalDateTime endDate, 
                                                  Pageable pageable);
    
    long countByStatus(PaymentStatus status);
    
    boolean existsByTransactionId(String transactionId);

     Optional<Payment> findByBooking(Booking booking);
    Optional<Payment> findByTransactionId(String transactionId);  // Added missing semicolon here
}