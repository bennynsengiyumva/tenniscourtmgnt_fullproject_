package com.tenniscourtmanagement.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.LeaveRequest;
import com.tenniscourtmanagement.model.LeaveStatus;
import com.tenniscourtmanagement.model.User;
import com.tenniscourtmanagement.repository.LeaveRequestRepository;
import com.tenniscourtmanagement.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public LeaveRequest createLeaveRequest(com.tenniscourtmanagement.dto.request.LeaveRequestCreateRequest request, Long coachId) {
        User coach = userRepository.findById(coachId)
                .orElseThrow(() -> new CustomException("Coach not found"));

        LeaveRequest leave = new LeaveRequest();
        leave.setCoach(coach);
        leave.setStartDate(request.getStartDate());
        leave.setEndDate(request.getEndDate());
        leave.setReason(request.getReason());
        leave.setCreatedAt(LocalDateTime.now());
        leave.setStatus(LeaveStatus.PENDING);

        return leaveRequestRepository.save(leave);
    }

    @Transactional
    public LeaveRequest approveByHr(Long leaveId, Long hrStaffId) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new CustomException("Leave request not found"));

        User hrStaff = userRepository.findById(hrStaffId)
                .orElseThrow(() -> new CustomException("HR staff not found"));

        leave.setHrApprover(hrStaff);
        leave.setStatus(LeaveStatus.APPROVED_BY_HR);
        leave.setUpdatedAt(LocalDateTime.now());

        notificationService.createNotification(
                leave.getCoach(),
                "Leave Approved by HR",
                "Your leave request has been approved by HR."
        );

        return leaveRequestRepository.save(leave);
    }@Transactional
public LeaveRequest approveByScheduling(Long leaveId, Long staffId) {
    LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new CustomException("Leave request not found"));

    User staff = userRepository.findById(staffId)
            .orElseThrow(() -> new CustomException("Scheduling staff not found"));

    leave.setSchedulingApprover(staff);
    leave.setStatus(LeaveStatus.APPROVED_BY_SCHEDULING);
    leave.setUpdatedAt(LocalDateTime.now());

    notificationService.createNotification(
            leave.getCoach(),
            "Leave Approved by Scheduling",
            "Your leave request has been approved by the scheduling team."
    );

    return leaveRequestRepository.save(leave);
}

@Transactional
public LeaveRequest approveByOperations(Long leaveId, Long staffId) {
    LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new CustomException("Leave request not found"));

    User staff = userRepository.findById(staffId)
            .orElseThrow(() -> new CustomException("Operations staff not found"));

    leave.setOperationsApprover(staff);
    leave.setStatus(LeaveStatus.APPROVED_BY_OPERATIONS);
    leave.setUpdatedAt(LocalDateTime.now());

    notificationService.createNotification(
            leave.getCoach(),
            "Leave Approved by Operations",
            "Your leave request has been approved by the operations team."
    );

    return leaveRequestRepository.save(leave);
}

@Transactional
public LeaveRequest rejectLeave(Long leaveId, Long rejectedById) {
    LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new CustomException("Leave request not found"));

    User rejectedBy = userRepository.findById(rejectedById)
            .orElseThrow(() -> new CustomException("Staff not found"));

    leave.setRejectedBy(rejectedBy); // Ensure this field exists in LeaveRequest
    leave.setStatus(LeaveStatus.REJECTED);
    leave.setUpdatedAt(LocalDateTime.now());

    notificationService.createNotification(
            leave.getCoach(),
            "Leave Request Rejected",
            "Your leave request has been rejected."
    );

    return leaveRequestRepository.save(leave);
}

@Transactional(readOnly = true)
public List<LeaveRequest> getLeaveRequestsByCoach(User coach) {
    return leaveRequestRepository.findByCoach(coach); // Implement this in your repository
}
}
