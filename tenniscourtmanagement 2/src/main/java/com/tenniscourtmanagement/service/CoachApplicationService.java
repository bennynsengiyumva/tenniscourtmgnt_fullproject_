package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.CoachApplicationRequest;
import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.model.CoachApplication.ApplicationStatus;
import com.tenniscourtmanagement.model.User;
import com.tenniscourtmanagement.repository.CoachApplicationRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CoachApplicationService {

    private final CoachApplicationRepository coachApplicationRepository;
    private final UserRepository userRepository;
    private final LetterService letterService;

    /**
     * Submit new coach application by a player
     */
    public CoachApplication submitApplication(CoachApplicationRequest request) {
        User currentUser = getCurrentUser();

        // Ensure player doesn't have an active application
        boolean exists = coachApplicationRepository.existsByPlayerAndStatusIn(
                currentUser,
                List.of(ApplicationStatus.PENDING, ApplicationStatus.DOCUMENTS_RECEIVED,
                        ApplicationStatus.HR_APPROVED, ApplicationStatus.OPERATIONS_APPROVED)
        );

        if (exists) {
            throw new RuntimeException("You already have an active or pending application.");
        }

        CoachApplication application = new CoachApplication();
        application.setPlayer(currentUser);
        application.setCertification(request.getCertification());
        application.setExperience(request.getExperience());
        application.setStatus(ApplicationStatus.PENDING);
        application.setCreatedAt(LocalDateTime.now());

        return coachApplicationRepository.save(application);
    }

    /**
     * Process uploaded documents (by receptionist)
     */
    public CoachApplication processDocuments(Long id, List<String> documentUrls) {
        CoachApplication application = getApplicationById(id);

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new RuntimeException("Only pending applications can have documents processed.");
        }

        application.setDocumentUrls(documentUrls);
        application.setStatus(ApplicationStatus.DOCUMENTS_RECEIVED);

        return coachApplicationRepository.save(application);
    }

    /**
     * Generate official approval letter
     */
    public CoachApplication generateOfficialLetter(Long id) {
        CoachApplication application = getApplicationById(id);

        if (application.getStatus() != ApplicationStatus.DOCUMENTS_RECEIVED) {
            throw new RuntimeException("Application must have documents received to generate letter.");
        }

        String path = letterService.generateLetter(application);
        application.setLetterUrl(path);
        application.setLetterGenerated(true);

        return coachApplicationRepository.save(application);
    }

    /**
     * HR signs the letter (keeps PDF on disk)
     */
    public CoachApplication signByHr(Long id) {
        CoachApplication application = getApplicationById(id);

        if (!application.isLetterGenerated()) {
            throw new RuntimeException("Letter must be generated before HR can sign.");
        }

        User currentUser = getCurrentUser();
        letterService.embedSignature(application, currentUser, "HR");

        application.setStatus(ApplicationStatus.HR_APPROVED);
        application.setHrSigned(true);
        application.setHrApprovedBy(currentUser);

        return coachApplicationRepository.save(application);
    }

    /**
     * Operations signs the letter (stores as Base64 and deletes file)
     */
    public CoachApplication signByOperations(Long id) {
        CoachApplication application = getApplicationById(id);

        if (application.getStatus() != ApplicationStatus.HR_APPROVED) {
            throw new RuntimeException("HR must approve before Operations can sign.");
        }

        User currentUser = getCurrentUser();
        letterService.embedSignature(application, currentUser, "OPERATIONS");

        application.setStatus(ApplicationStatus.OPERATIONS_APPROVED);
        application.setOperationsSigned(true);
        application.setOperationsApprovedBy(currentUser);

        // Final approval
        application.setStatus(ApplicationStatus.APPROVED);

        return coachApplicationRepository.save(application);
    }

    /**
     * Get application by ID
     */
    public CoachApplication getApplicationById(Long id) {
        return coachApplicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found with ID " + id));
    }

    /**
     * Get all applications (admin/staff)
     */
    public List<CoachApplication> getAllApplications() {
        return coachApplicationRepository.findAll();
    }

    /**
     * Get the logged-in player's current application
     */
    public CoachApplication getMyCurrentApplication() {
        User currentUser = getCurrentUser();
        return coachApplicationRepository.findTopByPlayerOrderByCreatedAtDesc(currentUser)
                .orElse(null);
    }

    /**
     * Get all applications of the logged-in player
     */
    public List<CoachApplication> getMyApplications() {
        User currentUser = getCurrentUser();
        return coachApplicationRepository.findByPlayerOrderByCreatedAtDesc(currentUser);
    }

    /**
     * Get applications by status
     */
    public List<CoachApplication> getApplicationsByStatus(ApplicationStatus status) {
        return coachApplicationRepository.findByStatus(status);
    }

    // ----------------------
    // Helper: Current User
    // ----------------------
    private User getCurrentUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserPrincipal userPrincipal) {
            // Since UserPrincipal only stores the ID, fetch the full User entity from database
            return userRepository.findById(userPrincipal.getId())
                    .orElseThrow(() -> new RuntimeException("User not found with ID: " + userPrincipal.getId()));
        }
        throw new RuntimeException("Unable to fetch logged-in user");
    }
}