package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.model.CoachApplication;
import com.tenniscourtmanagement.repository.CoachApplicationRepository;
import com.tenniscourtmanagement.service.LetterService;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;

@RestController
@RequestMapping("/api/letters")
public class LetterController {
    
    private final CoachApplicationRepository coachApplicationRepository;
    private final LetterService letterService;
    
    public LetterController(CoachApplicationRepository coachApplicationRepository, LetterService letterService) {
        this.coachApplicationRepository = coachApplicationRepository;
        this.letterService = letterService;
    }
    
    @GetMapping("/download-signed/{applicationId}")
    @PreAuthorize("hasAnyRole('COACH', 'RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN')")
    public ResponseEntity<ByteArrayResource> downloadSignedLetter(@PathVariable Long applicationId) {
        CoachApplication application = coachApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found with ID: " + applicationId));
        
        // Check if the letter is fully signed and has Base64 data
        String base64Data = application.getLetterBase64();
        if (base64Data == null || base64Data.isBlank()) {
            throw new RuntimeException("No fully signed letter available for application ID: " + applicationId + 
                                     ". Both HR and Operations signatures are required.");
        }
        
        // Convert Base64 back to byte array
        byte[] pdfData = Base64.getDecoder().decode(base64Data);
        ByteArrayResource resource = new ByteArrayResource(pdfData);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, 
                       "attachment; filename=signed_Coach_Application_" + applicationId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(pdfData.length)
                .body(resource);
    }
    
    @PostMapping("/download-pdf")
    @PreAuthorize("hasAnyRole('COACH', 'RECEPTIONIST', 'HR_STAFF', 'OPERATIONS_MANAGER', 'ADMIN')")
    public String downloadLetterPdf(@RequestParam Long applicationId, @RequestParam String outputPath) {
        CoachApplication application = coachApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found with ID: " + applicationId));
        try {
            String base64Pdf = application.getLetterBase64();
            if (base64Pdf == null || base64Pdf.isBlank()) {
                throw new RuntimeException("No signed letter available for download.");
            }
            byte[] pdfBytes = Base64.getDecoder().decode(base64Pdf);
            java.nio.file.Files.write(java.nio.file.Paths.get(outputPath), pdfBytes);
            org.slf4j.LoggerFactory.getLogger(LetterController.class)
                    .info("Letter PDF downloaded to: {}", outputPath);
            return outputPath;
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(LetterController.class)
                    .error("Failed to download letter PDF for application {}", application.getId(), e);
            throw new RuntimeException("Failed to download letter PDF", e);
        }
    }
}