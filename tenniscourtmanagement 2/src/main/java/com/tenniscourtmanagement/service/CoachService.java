package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.CoachAvailabilityRequest;
import com.tenniscourtmanagement.dto.response.CoachAvailabilityResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.CoachAvailabilityRepository;
import com.tenniscourtmanagement.repository.CoachRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CoachService {

    private final CoachRepository coachRepository;
    private final CoachAvailabilityRepository availabilityRepository;
    private final BookingService bookingService;
    private final NotificationService notificationService;

    public Coach getCurrentCoach() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        
        return coachRepository.findByIdWithRoles(principal.getId())
                .orElseThrow(() -> new CustomException("Coach not found"));
    }

    @Transactional
    public CoachAvailabilityResponse addAvailabilitySlot(CoachAvailabilityRequest request) {
        Coach coach = getCurrentCoach();
        
        // Check for overlapping availability slots
        List<CoachAvailability> existingSlots = availabilityRepository
                .findByCoachAndDayOfWeek(coach, com.tenniscourtmanagement.model.DayOfWeek.valueOf(request.getDayOfWeek().name()));
        
        for (CoachAvailability slot : existingSlots) {
            if (isTimeOverlap(slot.getStartTime(), slot.getEndTime(), 
                            request.getStartTime(), request.getEndTime())) {
                throw new CustomException("This time slot overlaps with an existing availability");
            }
        }
        
        CoachAvailability availability = new CoachAvailability();
        availability.setCoach(coach);
        availability.setDayOfWeek(request.getDayOfWeek());
        availability.setStartTime(request.getStartTime());
        availability.setEndTime(request.getEndTime());
        availability.setRecurring(request.isRecurring());
        availability.setValidFrom(request.getValidFrom());
        availability.setValidTo(request.getValidTo());
        
        availability = availabilityRepository.save(availability);
        
        return convertToResponse(availability);
    }

    @Transactional
    public String removeAvailabilitySlot(Long availabilityId) {
        Coach coach = getCurrentCoach();
        CoachAvailability availability = availabilityRepository.findById(availabilityId)
                .orElseThrow(() -> new CustomException("Availability slot not found"));
        
        if (!availability.getCoach().equals(coach)) {
            throw new CustomException("You can only remove your own availability slots");
        }
        
        if (bookingService.hasUpcomingBookingsForAvailability(coach, availability.getValidFrom())) {
            throw new CustomException("Cannot remove availability slot with upcoming bookings");
        }
        
        availabilityRepository.delete(availability);
        return "Availability slot removed successfully";
    }

    public Page<CoachAvailabilityResponse> getCoachAvailability(Pageable pageable) {
        Coach coach = getCurrentCoach();
        return availabilityRepository.findByCoach(coach, pageable)
                .map(this::convertToResponse);
    }

    public boolean isCoachAvailable(Long coachId, LocalDateTime startTime, LocalDateTime endTime) {
        // Extract date and time components
        java.time.DayOfWeek javaDayOfWeek = startTime.getDayOfWeek();
        LocalTime requestedStartTime = startTime.toLocalTime();
        LocalTime requestedEndTime = endTime.toLocalTime();

        // Convert java.time.DayOfWeek to com.tenniscourtmanagement.model.DayOfWeek
        com.tenniscourtmanagement.model.DayOfWeek modelDayOfWeek =
                com.tenniscourtmanagement.model.DayOfWeek.valueOf(javaDayOfWeek.name());

        // Fetch availability slots for the coach on the specific day
        List<CoachAvailability> availabilitySlots = availabilityRepository
                .findByCoachIdAndDayOfWeek(coachId, modelDayOfWeek);

        // Check if requested time fits within any available slot
        boolean isAvailable = availabilitySlots.stream()
                .anyMatch(slot -> isTimeWithinSlot(requestedStartTime, requestedEndTime,
                        slot.getStartTime(), slot.getEndTime()));

        if (!isAvailable) {
            return false;
        }

        // Ensure there's no conflicting booking
        return !bookingService.hasBookingConflict(coachId, startTime, endTime);
    }

    @Transactional
    public String approveCoach(Long coachId) {
        Coach coach = coachRepository.findByIdWithRoles(coachId)
                .orElseThrow(() -> new CustomException("Coach not found"));
        
        if (!coach.getRoles().stream().anyMatch(role -> role.getName() == ERole.ROLE_COACH)) {
            throw new CustomException("User is not a coach");
        }
        
        coach.setApproved(true);
        coach.setApprovalDate(LocalDateTime.now());
        coachRepository.save(coach);
        
        // Send notification to coach
        notificationService.sendCoachApprovalNotification(coach);
        
        return "Coach approved successfully";
    }

    public Page<Coach> getAllApprovedCoaches(Pageable pageable) {
        return coachRepository.findByApproved(true, pageable);
    }

    private boolean isTimeOverlap(LocalTime start1, LocalTime end1, 
                                LocalTime start2, LocalTime end2) {
        return start1.isBefore(end2) && start2.isBefore(end1);
    }

    private boolean isTimeWithinSlot(LocalTime requestedStart, LocalTime requestedEnd,
                                   LocalTime slotStart, LocalTime slotEnd) {
        return !requestedStart.isBefore(slotStart) && !requestedEnd.isAfter(slotEnd);
    }

    private CoachAvailabilityResponse convertToResponse(CoachAvailability availability) {
        CoachAvailabilityResponse response = new CoachAvailabilityResponse();
        response.setId(availability.getId());
        response.setDayOfWeek(availability.getDayOfWeek());
        response.setStartTime(availability.getStartTime());
        response.setEndTime(availability.getEndTime());
        response.setRecurring(availability.isRecurring());
        response.setValidFrom(availability.getValidFrom());
        response.setValidTo(availability.getValidTo());
        return response;
    }
}