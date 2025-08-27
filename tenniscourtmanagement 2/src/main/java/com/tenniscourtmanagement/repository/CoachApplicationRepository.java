package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.model.CoachApplication.ApplicationStatus;
import com.tenniscourtmanagement.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CoachApplicationRepository extends JpaRepository<CoachApplication, Long> {

    // Check if a player has an existing application with given statuses
    boolean existsByPlayerAndStatusIn(User player, List<ApplicationStatus> statuses);

    // Get the most recent application for a player
    Optional<CoachApplication> findTopByPlayerOrderByCreatedAtDesc(User player);

    // Get all applications for a player ordered by creation date
    List<CoachApplication> findByPlayerOrderByCreatedAtDesc(User player);

    // Get applications by status
    List<CoachApplication> findByStatus(ApplicationStatus status);

    // Get applications received by a specific user (receptionist, HR, etc.)
    List<CoachApplication> findByReceivedBy(User receivedBy);

    // Get applications approved by HR
    List<CoachApplication> findByHrApprovedBy(User hrApprover);

    // Get applications approved by Operations
    List<CoachApplication> findByOperationsApprovedBy(User operationsApprover);

    // Get applications approved by either HR or Operations
    List<CoachApplication> findByHrApprovedByOrOperationsApprovedBy(User hrApprover, User operationsApprover);
}
