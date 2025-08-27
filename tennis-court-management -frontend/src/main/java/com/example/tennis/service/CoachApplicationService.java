package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.CoachApplicationRequest;
import com.tenniscourtmanagement.dto.response.CoachApplicationResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.model.User;
import com.tenniscourtmanagement.repository.CoachApplicationRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CoachApplicationService {

    private final CoachApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public CoachApplicationResponse submitApplication(CoachApplicationRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User player = userRepository.findById(principal.getId())
                .orElseThrow(() -> new CustomException("User not found"));

        if (player.getRoles().stream().anyMatch(role -> role.getName() == ERole.ROLE_COACH)) {
            throw new CustomException("You are already a coach");
        }

        List<CoachApplication> pendingApps = applicationRepository.findByPlayerAndStatus(
                player, CoachApplication.ApplicationStatus.PENDING_RECEPTIONIST_REVIEW);

        if (!pendingApps.isEmpty()) {
            throw new CustomException("You already have a pending application");
        }

        CoachApplication application = modelMapper.map(request, CoachApplication.class);
        application.setPlayer(player);
        application.setCreatedAt(LocalDateTime.now());
        application = applicationRepository.save(application);
        return modelMapper.map(application, CoachApplicationResponse.class);
    }

    public CoachApplicationResponse getMyApplicationStatus() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User player = userRepository.findById(principal.getId())
                .orElseThrow(() -> new CustomException("User not found"));

        CoachApplication application = applicationRepository.findByPlayer(player);
        if (application == null) {
            return null;
        }
        return modelMapper.map(application, CoachApplicationResponse.class);
    }

    public List<CoachApplicationResponse> getAllApplications() {
        return applicationRepository.findAll().stream()
                .map(application -> modelMapper.map(application, CoachApplicationResponse.class))
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateApplicationStatus(Long id, String status, String notes) {
        CoachApplication application = applicationRepository.findById(id)
                .orElseThrow(() -> new CustomException("Application not found"));

        try {
            application.setStatus(CoachApplication.ApplicationStatus.valueOf(status));
        } catch (IllegalArgumentException e) {
            throw new CustomException("Invalid status provided: " + status);
        }

        if (notes != null) {
            application.setReceptionistNotes(notes);
        }

        applicationRepository.save(application);
    }
}
