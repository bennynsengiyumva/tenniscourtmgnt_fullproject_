package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.CoachApplicationRequest;

import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.model.CoachApplication.ApplicationStatus;
import com.tenniscourtmanagement.service.CoachApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;
import java.util.List;

@RestController
@RequestMapping("/api/coach-applications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CoachApplicationController {

    private final CoachApplicationService coachApplicationService;

    @PostMapping
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<CoachApplication> submitApplication(@RequestBody CoachApplicationRequest request) {
        return ResponseEntity.ok(coachApplicationService.submitApplication(request));
    }

    @PutMapping("/{id}/documents")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<CoachApplication> processDocuments(
            @PathVariable Long id,
            @RequestBody List<String> documentUrls) {
        return ResponseEntity.ok(coachApplicationService.processDocuments(id, documentUrls));
    }

    @PostMapping("/{id}/generate-letter")
    @PreAuthorize("hasRole('RECEPTIONIST')")
    public ResponseEntity<CoachApplication> generateLetter(@PathVariable Long id) {
        return ResponseEntity.ok(coachApplicationService.generateOfficialLetter(id));
    }

    @PostMapping("/{id}/sign-hr")
    @PreAuthorize("hasRole('HR_STAFF')")
    public ResponseEntity<CoachApplication> signByHr(@PathVariable Long id) {
        return ResponseEntity.ok(coachApplicationService.signByHr(id));
    }

    @PostMapping("/{id}/sign-operations")
    @PreAuthorize("hasRole('OPERATIONS_MANAGER')")
    public ResponseEntity<CoachApplication> signByOperations(@PathVariable Long id) {
        return ResponseEntity.ok(coachApplicationService.signByOperations(id));
    }

    @GetMapping("/{id}/signed-letter")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'PLAYER')")
    public ResponseEntity<byte[]> viewSignedLetter(@PathVariable Long id) {
        CoachApplication application = coachApplicationService.getApplicationById(id);

        if (application.getLetterBase64() == null || application.getLetterBase64().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        byte[] decodedPdf = Base64.getDecoder().decode(application.getLetterBase64());

        return ResponseEntity.ok()
                .header("Content-Disposition", "inline; filename=CoachApplication_" + id + "_signed.pdf")
                .header("Content-Type", "application/pdf")
                .body(decodedPdf);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN')")
    public ResponseEntity<List<CoachApplication>> getAllApplications() {
        return ResponseEntity.ok(coachApplicationService.getAllApplications());
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<CoachApplication> getMyCurrentApplication() {
        CoachApplication application = coachApplicationService.getMyCurrentApplication();
        return (application == null) ? ResponseEntity.notFound().build() : ResponseEntity.ok(application);
    }

    @GetMapping("/my-applications")
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<List<CoachApplication>> getMyApplications() {
        return ResponseEntity.ok(coachApplicationService.getMyApplications());
    }

@GetMapping("/status/{status}")
@PreAuthorize("hasAnyRole('RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN')")
public ResponseEntity<?> getApplicationsByStatus(@PathVariable String status) {
    ApplicationStatus appStatus;
    try {
        appStatus = ApplicationStatus.valueOf(status.toUpperCase());
    } catch (IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body("Invalid application status: " + status);
    }

    List<CoachApplication> applications = coachApplicationService.getApplicationsByStatus(appStatus);
    return ResponseEntity.ok(applications);
}




    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN', 'PLAYER')")
    public ResponseEntity<CoachApplication> getApplicationById(@PathVariable Long id) {
        return ResponseEntity.ok(coachApplicationService.getApplicationById(id));
    }



    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("CoachApplicationController is working!");
    }
}
