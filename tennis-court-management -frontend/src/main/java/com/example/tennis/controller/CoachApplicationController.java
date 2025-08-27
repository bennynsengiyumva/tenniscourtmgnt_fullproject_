package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.CoachApplicationRequest;
import com.tenniscourtmanagement.dto.response.CoachApplicationResponse;
import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.service.CoachApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coach-applications")
@RequiredArgsConstructor
public class CoachApplicationController {

    private final CoachApplicationService coachApplicationService;

    @PostMapping
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<CoachApplicationResponse> submitApplication(@RequestBody CoachApplicationRequest request) {
        return new ResponseEntity<>(coachApplicationService.submitApplication(request), HttpStatus.CREATED);
    }

    @GetMapping("/my-status")
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<CoachApplicationResponse> getMyApplicationStatus() {
        return ResponseEntity.ok(coachApplicationService.getMyApplicationStatus());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN')")
    public ResponseEntity<List<CoachApplicationResponse>> getAllApplications() {
        return ResponseEntity.ok(coachApplicationService.getAllApplications());
    }

    @PostMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN')")
    public ResponseEntity<String> updateApplicationStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String notes) {
        coachApplicationService.updateApplicationStatus(id, status, notes);
        return ResponseEntity.ok("Application status updated successfully.");
    }
}
