package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.BookingCreateRequest;
import com.tenniscourtmanagement.dto.response.BookingResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.BookingRepository;
import com.tenniscourtmanagement.repository.CourtRepository;
import com.tenniscourtmanagement.repository.LeaveRequestRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final CourtRepository courtRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final NotificationService notificationService;
    private final PaymentService paymentService;
    private final LeaveRequestRepository leaveRequestRepository;

    public Page<BookingResponse> getAllBookings(Pageable pageable) {
        return bookingRepository.findAll(pageable)
                .map(booking -> modelMapper.map(booking, BookingResponse.class));
    }

    public Page<BookingResponse> searchBookings(String query, Pageable pageable) {
        return bookingRepository.findByNotesContainingIgnoreCase(query, pageable)
                .map(booking -> modelMapper.map(booking, BookingResponse.class));
    }

    public BookingResponse getBookingById(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new CustomException("Booking not found"));
        return modelMapper.map(booking, BookingResponse.class);
    }

    public Page<BookingResponse> getUserBookings(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));

        return bookingRepository.findByPlayer(user, pageable)
                .map(booking -> modelMapper.map(booking, BookingResponse.class));
    }

    public Page<BookingResponse> getCoachBookings(Long coachId, Pageable pageable) {
        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new CustomException("Coach not found"));

        return bookingRepository.findByCoach(coach, pageable)
                .map(booking -> modelMapper.map(booking, BookingResponse.class));
    }

    public List<BookingResponse> getBookingsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        List<Booking> bookings = bookingRepository.findByStartTimeBetween(startDate, endDate);
        return bookings.stream()
                .map(booking -> modelMapper.map(booking, BookingResponse.class))
                .collect(Collectors.toList());
    }

    @Transactional(isolation = Isolation.SERIALIZABLE)
    public BookingResponse createBooking(BookingCreateRequest bookingRequest) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        User player = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new CustomException("User not found"));

        Court court = courtRepository.findById(bookingRequest.getCourtId())
                .orElseThrow(() -> new CustomException("Court not found"));

        if (!isCourtAvailable(court.getId(), bookingRequest.getStartTime(), bookingRequest.getEndTime())) {
            throw new CustomException("Court is not available at the requested time");
        }

        if (!court.isActive()) {
            throw new CustomException("Selected court is not available for booking");
        }

        LocalDateTime startTime = bookingRequest.getStartTime();
        LocalDateTime endTime = bookingRequest.getEndTime();

        if (startTime.isBefore(LocalDateTime.now())) {
            throw new CustomException("Cannot book in the past");
        }

        if (endTime.isBefore(startTime)) {
            throw new CustomException("End time must be after start time");
        }

        User coach = null;
        double coachRate = 0.0;

        if (bookingRequest.getCoachId() != null) {
            coach = userRepository.findById(bookingRequest.getCoachId())
                    .orElseThrow(() -> new CustomException("Coach not found"));

            if (!coach.getRoles().stream().anyMatch(role -> role.getName() == ERole.ROLE_COACH)) {
                throw new CustomException("Selected user is not a coach");
            }

            if (!isCoachAvailable(coach.getId(), startTime, endTime)) {
                throw new CustomException("Coach is not available at the requested time");
            }

            if (Duration.between(startTime, endTime).toMinutes() < 60) {
                throw new CustomException("Minimum booking duration is 1 hour");
            }

            if (coach instanceof Coach) {
                coachRate = ((Coach) coach).getHourlyRate();
            }
        }

        long hours = Duration.between(startTime, endTime).toHours();
        double totalCost = hours * court.getHourlyRate();
        if (coach != null) {
            totalCost += hours * coachRate;
        }

        Booking booking = new Booking();
        booking.setCourt(court);
        booking.setPlayer(player);
        booking.setCoach(coach);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setTotalCost(totalCost);
        booking.setNotes(bookingRequest.getNotes());
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setCreatedAt(LocalDateTime.now());

        Booking savedBooking = bookingRepository.save(booking);

        notificationService.createNotification(
                player,
                "Booking Pending Payment",
                String.format("Your booking #%d for court %s on %s is pending payment. Amount due: $%.2f",
                        savedBooking.getId(),
                        savedBooking.getCourt().getName(),
                        savedBooking.getStartTime(),
                        savedBooking.getTotalCost())
        );

        return modelMapper.map(savedBooking, BookingResponse.class);
    }

    @Transactional
    public BookingResponse updateBooking(Long id, BookingCreateRequest bookingRequest) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new CustomException("Booking not found"));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new CustomException("Only confirmed bookings can be modified");
        }

        Court court = courtRepository.findById(bookingRequest.getCourtId())
                .orElseThrow(() -> new CustomException("Court not found"));

        LocalDateTime startTime = bookingRequest.getStartTime();
        LocalDateTime endTime = bookingRequest.getEndTime();

        if (!isCourtAvailable(court.getId(), startTime, endTime, id)) {
            if (!booking.getCourt().equals(court)) {
                throw new CustomException("Court is not available at the requested time");
            }
        }

        long hours = Duration.between(startTime, endTime).toHours();
        double totalCost = hours * court.getHourlyRate();

        User coach = null;
        double coachRate = 0.0;

        if (bookingRequest.getCoachId() != null) {
            coach = userRepository.findById(bookingRequest.getCoachId())
                    .orElseThrow(() -> new CustomException("Coach not found"));

            if (!isCoachAvailable(coach.getId(), startTime, endTime, id)) {
                if (!coach.equals(booking.getCoach())) {
                    throw new CustomException("Coach is not available at the requested time");
                }
            }

            if (coach instanceof Coach) {
                coachRate = ((Coach) coach).getHourlyRate();
            }

            totalCost += hours * coachRate;
        }

        booking.setCourt(court);
        booking.setCoach(coach);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setTotalCost(totalCost);
        booking.setNotes(bookingRequest.getNotes());

        Booking updatedBooking = bookingRepository.save(booking);

        notificationService.createBookingUpdateNotification(booking.getPlayer(), updatedBooking);
        if (coach != null) {
            notificationService.createBookingUpdateNotification(coach, updatedBooking);
        }

        return modelMapper.map(updatedBooking, BookingResponse.class);
    }

    @Transactional
    public String cancelBooking(Long id, String reason) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new CustomException("Booking not found"));

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new CustomException("Only confirmed bookings can be cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelReason(reason);
        booking.setCanceledAt(LocalDateTime.now());
        bookingRepository.save(booking);

        notificationService.createBookingCancellationNotification(booking.getPlayer(), booking);
        if (booking.getCoach() != null) {
            notificationService.createBookingCancellationNotification(booking.getCoach(), booking);
        }

        paymentService.processRefund(booking);

        return "Booking cancelled successfully";
    }

    public String completeBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new CustomException("Booking not found"));

        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        return "Booking marked as completed";
    }

    public boolean isCourtAvailable(Long courtId, LocalDateTime startTime, LocalDateTime endTime) {
        return bookingRepository.findByCourtIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                courtId, endTime, startTime).isEmpty();
    }

    public boolean isCourtAvailable(Long courtId, LocalDateTime startTime, LocalDateTime endTime, Long excludeBookingId) {
        List<Booking> bookings = bookingRepository.findByCourtIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                courtId, endTime, startTime);
        return bookings.stream().allMatch(b -> b.getId().equals(excludeBookingId));
    }

    public boolean isCoachAvailable(Long coachId, LocalDateTime startTime, LocalDateTime endTime) {
        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new CustomException("Coach not found"));

        List<LeaveRequest> leaves = leaveRequestRepository.findByCoachAndStatusIn(
                coach, List.of(LeaveStatus.APPROVED_BY_OPERATIONS));

        for (LeaveRequest leave : leaves) {
            if (startTime.toLocalDate().isBefore(leave.getEndDate()) &&
                    endTime.toLocalDate().isAfter(leave.getStartDate())) {
                return false;
            }
        }

        return bookingRepository.findByCoachIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                coachId, endTime, startTime).isEmpty();
    }

    public boolean isCoachAvailable(Long coachId, LocalDateTime startTime, LocalDateTime endTime, Long excludeBookingId) {
        List<Booking> bookings = bookingRepository.findByCoachIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                coachId, endTime, startTime);
        return bookings.stream().allMatch(b -> b.getId().equals(excludeBookingId));
    }

    public List<BookingResponse> getUserActiveBookings(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));

        List<Booking> bookings = bookingRepository.findByPlayerAndStatusIn(
                user, List.of(BookingStatus.CONFIRMED));

        return bookings.stream()
                .map(booking -> modelMapper.map(booking, BookingResponse.class))
                .collect(Collectors.toList());
    }

    public boolean hasUpcomingBookingsForAvailability(User coach, LocalDateTime now) {
        return bookingRepository.existsByCoachAndStartTimeAfterAndStatusIn(
                coach, now, List.of(BookingStatus.CONFIRMED));
    }

    public boolean hasBookingConflict(Long coachId, LocalDateTime startTime, LocalDateTime endTime) {
        return !bookingRepository.findByCoachIdAndStartTimeLessThanEqualAndEndTimeGreaterThanEqual(
                coachId, endTime, startTime).isEmpty();
    }

    @Transactional
    public BookingResponse createBookingAsReceptionist(BookingCreateRequest request) {
        if (request.getPlayerEmail() == null || request.getPlayerEmail().isEmpty()) {
            throw new CustomException("Player email is required for receptionist booking");
        }

        User player = userRepository.findByEmail(request.getPlayerEmail())
                .orElseThrow(() -> new CustomException("Player with email " + request.getPlayerEmail() + " not found"));

        Court court = courtRepository.findById(request.getCourtId())
                .orElseThrow(() -> new CustomException("Court not found"));

        LocalDateTime startTime = request.getStartTime();
        LocalDateTime endTime = request.getEndTime();

        if (!isCourtAvailable(court.getId(), startTime, endTime)) {
            throw new CustomException("Court is not available at the requested time");
        }

        if (!court.isActive()) {
            throw new CustomException("Selected court is not available for booking");
        }

        if (startTime.isBefore(LocalDateTime.now())) {
            throw new CustomException("Cannot book in the past");
        }

        if (endTime.isBefore(startTime)) {
            throw new CustomException("End time must be after start time");
        }

        User coach = null;
        double coachRate = 0.0;

        if (request.getCoachId() != null) {
            coach = userRepository.findById(request.getCoachId())
                    .orElseThrow(() -> new CustomException("Coach not found"));

            if (!coach.getRoles().stream().anyMatch(role -> role.getName() == ERole.ROLE_COACH)) {
                throw new CustomException("Selected user is not a coach");
            }

            if (!isCoachAvailable(coach.getId(), startTime, endTime)) {
                throw new CustomException("Coach is not available at the requested time");
            }

            if (coach instanceof Coach) {
                coachRate = ((Coach) coach).getHourlyRate();
            }
        }

        long hours = Duration.between(startTime, endTime).toHours();
        double totalCost = hours * court.getHourlyRate();
        if (coach != null) {
            totalCost += hours * coachRate;
        }

        Booking booking = new Booking();
        booking.setCourt(court);
        booking.setPlayer(player);
        booking.setCoach(coach);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setTotalCost(totalCost);
        booking.setNotes(request.getNotes());
        booking.setStatus(BookingStatus.PENDING_PAYMENT);
        booking.setCreatedAt(LocalDateTime.now());

        Booking savedBooking = bookingRepository.save(booking);

        notificationService.createNotification(
                player,
                "Booking Pending Payment",
                String.format("Your booking #%d for court %s on %s is pending payment. Amount due: $%.2f",
                        savedBooking.getId(),
                        savedBooking.getCourt().getName(),
                        savedBooking.getStartTime(),
                        savedBooking.getTotalCost())
        );

        return modelMapper.map(savedBooking, BookingResponse.class);
    }
}
