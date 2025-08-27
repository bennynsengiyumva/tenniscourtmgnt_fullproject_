package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.response.CoachRatingResponse;
import com.tenniscourtmanagement.dto.response.FeedbackResponse;
import com.tenniscourtmanagement.model.Feedback;
import com.tenniscourtmanagement.service.FeedbackService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private final FeedbackService feedbackService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<FeedbackResponse>> getAllFeedback(
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(feedbackService.getAllFeedback(pageable));
    }

    @GetMapping("/search")
    public ResponseEntity<Page<FeedbackResponse>> searchFeedback(
            @RequestParam String query,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(feedbackService.searchFeedback(query, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FeedbackResponse> getFeedbackById(@PathVariable Long id) {
        return ResponseEntity.ok(feedbackService.getFeedbackById(id));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN') or #userId == principal.id")
    public ResponseEntity<Page<FeedbackResponse>> getUserFeedback(
            @PathVariable Long userId,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(feedbackService.getUserFeedback(userId, pageable));
    }

    @GetMapping("/coach/{coachId}")
    public ResponseEntity<Page<FeedbackResponse>> getCoachFeedback(
            @PathVariable Long coachId,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(feedbackService.getCoachFeedback(coachId, pageable));
    }

    @GetMapping("/coach/{coachId}/rating")
    public ResponseEntity<Double> getCoachAverageRating(@PathVariable Long coachId) {
        return ResponseEntity.ok(feedbackService.getCoachAverageRating(coachId));
    }

    @PostMapping
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<FeedbackResponse> createFeedback(@RequestBody Feedback feedback) {
        return ResponseEntity.ok(feedbackService.createFeedback(feedback));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<FeedbackResponse> updateFeedback(
            @PathVariable Long id,
            @RequestBody Feedback feedbackDetails) {
        return ResponseEntity.ok(feedbackService.updateFeedback(id, feedbackDetails));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('PLAYER')")
    public ResponseEntity<String> deleteFeedback(@PathVariable Long id) {
        return ResponseEntity.ok(feedbackService.deleteFeedback(id));
    }

    @GetMapping("/top-coaches")
    public ResponseEntity<List<CoachRatingResponse>> getTopRatedCoaches(
            @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(feedbackService.getTopRatedCoaches(limit));
    }
}