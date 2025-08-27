package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Booking;
import com.tenniscourtmanagement.model.BookingStatus;
import com.tenniscourtmanagement.model.CoachAvailability;
import com.tenniscourtmanagement.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    Page<Booking> findByPlayer(User player, Pageable pageable);
    Page<Booking> findByCoach(User coach, Pageable pageable);
    Page<Booking> findByCourtId(Long courtId, Pageable pageable);
    
    @Query("SELECT b FROM Booking b WHERE " +
            "b.player = :user OR " +
            "b.coach = :user OR " +
            "b.court.id IN (SELECT c.id FROM Court c WHERE c.id = :courtId)")
    Page<Booking> findUserBookings(@Param("user") User user, 
                                 @Param("courtId") Long courtId, 
                                 Pageable pageable);
    
    @Query("SELECT b FROM Booking b WHERE " +
            "(b.startTime >= :startDate AND b.startTime <= :endDate) AND " +
            "b.status = :status")
    List<Booking> findBookingsByDateRangeAndStatus(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("status") BookingStatus status);
    
    @Query("SELECT b FROM Booking b WHERE " +
            "LOWER(b.player.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(b.player.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(b.coach.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(b.coach.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(b.court.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Booking> searchBookings(@Param("query") String query, Pageable pageable);
    
    @Query("SELECT b FROM Booking b WHERE " +
       "b.court.id = :courtId AND " +
       "b.status = 'CONFIRMED' AND " +
       "b.startTime < :endTime AND " +
       "b.endTime > :startTime")
    List<Booking> findByCourtIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
        @Param("courtId") Long courtId,
        @Param("endTime") LocalDateTime endTime,
        @Param("startTime") LocalDateTime startTime);

    @Query("SELECT b FROM Booking b WHERE " +
           "b.court.id = :courtId AND " +
           "b.status = 'CONFIRMED' AND " +
           "b.startTime < :endTime AND " +
           "b.endTime > :startTime AND " +
           "b.id != :excludeBookingId")
    List<Booking> findByCourtIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqualAndIdNot(
        @Param("courtId") Long courtId,
        @Param("endTime") LocalDateTime endTime,
        @Param("startTime") LocalDateTime startTime,
        @Param("excludeBookingId") Long excludeBookingId);

    @Query("SELECT b FROM Booking b WHERE " +
           "b.coach.id = :coachId AND " +
           "b.status = 'CONFIRMED' AND " +
           "b.startTime < :endTime AND " +
           "b.endTime > :startTime")
    List<Booking> findByCoachIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
        @Param("coachId") Long coachId,
        @Param("endTime") LocalDateTime endTime,
        @Param("startTime") LocalDateTime startTime);

    @Query("SELECT b FROM Booking b WHERE " +
           "b.coach.id = :coachId AND " +
           "b.status = 'CONFIRMED' AND " +
           "b.startTime < :endTime AND " +
           "b.endTime > :startTime AND " +
           "b.id != :excludeBookingId")
    List<Booking> findByCoachIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqualAndIdNot(
        @Param("coachId") Long coachId,
        @Param("endTime") LocalDateTime endTime,
        @Param("startTime") LocalDateTime startTime,
        @Param("excludeBookingId") Long excludeBookingId);
    
    @Query("SELECT CASE WHEN COUNT(b) = 0 THEN true ELSE false END " +
           "FROM Booking b WHERE b.court.id = :courtId " +
           "AND ((b.startTime < :endTime AND b.endTime > :startTime) " +
           "AND b.status = 'CONFIRMED')")
    boolean isCourtAvailable(
            @Param("courtId") Long courtId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
    
    @Query("SELECT CASE WHEN COUNT(b) = 0 THEN true ELSE false END " +
           "FROM Booking b WHERE b.coach.id = :coachId " +
           "AND ((b.startTime < :endTime AND b.endTime > :startTime) " +
           "AND b.status = 'CONFIRMED')")
    boolean isCoachAvailable(
            @Param("coachId") Long coachId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
            
    // REMOVED: boolean existsByCoachAvailabilityAndStartTimeAfter(CoachAvailability availability, LocalDateTime time);
    // REPLACED WITH: Query-based method that properly handles the relationship
    @Query("SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END FROM Booking b " +
           "JOIN b.coach.availabilitySlots avail " +
           "WHERE avail = :availability AND b.startTime > :time")
    boolean existsBookingForAvailabilityAfterTime(@Param("availability") CoachAvailability availability, 
                                                 @Param("time") LocalDateTime time);
    
    @Query("SELECT CASE WHEN COUNT(b) > 0 THEN true ELSE false END FROM Booking b " +
           "WHERE b.coach.id = :coachId AND " +
           "((b.startTime < :end AND b.endTime > :start))")
    boolean existsByCoachIdAndTimeOverlap(@Param("coachId") Long coachId,
                                          @Param("start") LocalDateTime start,
                                          @Param("end") LocalDateTime end);
                                          
    Page<Booking> findByNotesContainingIgnoreCase(String notes, Pageable pageable);

    // Find bookings between a date range (for reports or filtering)
    List<Booking> findByStartTimeBetween(LocalDateTime start, LocalDateTime end);

    // Find bookings for a specific player and multiple statuses (e.g. active bookings)
    List<Booking> findByPlayerAndStatusIn(User player, List<BookingStatus> statuses);

    boolean existsByCoachAndStartTimeAfterAndStatusIn(User coach, LocalDateTime now, List<BookingStatus> statuses);

    List<Booking> findByCoachIdAndStartTimeBetween(Long coachId, LocalDateTime start, LocalDateTime end);
    List<Booking> findByStatusAndStartTimeBetween(BookingStatus status, LocalDateTime start, LocalDateTime end);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.player.id = :userId OR b.coach.id = :userId")
    long countByUserId(@Param("userId") Long userId);
}