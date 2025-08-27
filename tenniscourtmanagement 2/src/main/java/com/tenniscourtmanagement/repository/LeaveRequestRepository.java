package com.tenniscourtmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tenniscourtmanagement.model.LeaveRequest;
import com.tenniscourtmanagement.model.LeaveStatus;
import com.tenniscourtmanagement.model.User;

    public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByCoach(User coach);
    List<LeaveRequest> findByStatus(LeaveStatus status);
    List<LeaveRequest> findByHrApproverOrSchedulingApproverOrOperationsApprover(User hr, User scheduling, User operations);
     List<LeaveRequest> findByCoachAndStatusIn(User coach, List<LeaveStatus> statuses);
}

