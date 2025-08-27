package com.tenniscourtmanagement.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.tenniscourtmanagement.dto.request.LeaveRequestCreateRequest;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.model.LeaveRequest;
import com.tenniscourtmanagement.service.LeaveService;
import com.tenniscourtmanagement.service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/leave")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveService leaveService;
    private final UserService userService;

    // 🟦 Coach submits leave request
    @PostMapping("/request")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<LeaveRequest> createLeaveRequest(
            @RequestBody LeaveRequestCreateRequest request) {
        UserResponse currentUser = userService.getCurrentUser();
        return ResponseEntity.ok(leaveService.createLeaveRequest(request, currentUser.getId()));
    }

    // 🟦 Coach views own leave requests
    @GetMapping("/my-requests")
    @PreAuthorize("hasRole('COACH')")
    public ResponseEntity<List<LeaveRequest>> getMyLeaveRequests() {
        UserResponse currentUser = userService.getCurrentUser();
        return ResponseEntity.ok(
    leaveService.getLeaveRequestsByCoach(userService.getUserEntityById(currentUser.getId()))
);

    }

    // 🟩 HR Staff approves
    @PutMapping("/{id}/approve/hr")
    @PreAuthorize("hasRole('HR_STAFF')")
    public ResponseEntity<LeaveRequest> approveByHr(@PathVariable Long id) {
        UserResponse currentUser = userService.getCurrentUser();
        return ResponseEntity.ok(leaveService.approveByHr(id, currentUser.getId()));
    }

    // 🟨 Scheduling Staff approves
    @PutMapping("/{id}/approve/scheduling")
    @PreAuthorize("hasRole('SCHEDULING_STAFF')")
    public ResponseEntity<LeaveRequest> approveByScheduling(@PathVariable Long id) {
        UserResponse currentUser = userService.getCurrentUser();
        return ResponseEntity.ok(leaveService.approveByScheduling(id, currentUser.getId()));
    }

    // 🟥 Operations Staff approves
    @PutMapping("/{id}/approve/operations")
    @PreAuthorize("hasRole('OPERATIONS_STAFF')")
    public ResponseEntity<LeaveRequest> approveByOperations(@PathVariable Long id) {
        UserResponse currentUser = userService.getCurrentUser();
        return ResponseEntity.ok(leaveService.approveByOperations(id, currentUser.getId()));
    }

    // ❌ Reject a leave request
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('HR_STAFF','SCHEDULING_STAFF','OPERATIONS_STAFF')")
    public ResponseEntity<LeaveRequest> rejectLeave(@PathVariable Long id) {
        UserResponse currentUser = userService.getCurrentUser();
        return ResponseEntity.ok(leaveService.rejectLeave(id, currentUser.getId()));
    }
}
