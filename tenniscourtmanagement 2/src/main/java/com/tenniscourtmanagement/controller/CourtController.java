package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.response.CourtResponse;
import com.tenniscourtmanagement.service.CourtService;
import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/courts")
@RequiredArgsConstructor
public class CourtController {
    
    private final CourtService courtService;
    
    @GetMapping
    public ResponseEntity<Page<CourtResponse>> getAllCourts(Pageable pageable) {
        return ResponseEntity.ok(courtService.getAllCourts(pageable));
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<CourtResponse>> searchCourts(
            @RequestParam String query, 
            Pageable pageable) {
        return ResponseEntity.ok(courtService.searchCourts(query, pageable));
    }
    
    @GetMapping("/available")
    public ResponseEntity<List<CourtResponse>> findAvailableCourts(
            @RequestParam String startTime,
            @RequestParam String endTime) {
        return ResponseEntity.ok(courtService.findAvailableCourts(
                LocalDateTime.parse(startTime), LocalDateTime.parse(endTime)));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<CourtResponse> getCourtById(@PathVariable Long id) {
        return ResponseEntity.ok(courtService.getCourtById(id));
    }
     @GetMapping("/active")
    public ResponseEntity<List<CourtResponse>> getAllActiveCourts() {
        return ResponseEntity.ok(courtService.getAllActiveCourts());
    }
    
    @GetMapping("/maintenance-due")
    public ResponseEntity<List<CourtResponse>> getCourtsNeedingMaintenance() {
        return ResponseEntity.ok(courtService.getCourtsNeedingMaintenance());
    }
    
    @GetMapping("/stats")
    public ResponseEntity<CourtStats> getCourtStatistics() {
        return ResponseEntity.ok(courtService.getCourtStatistics());
    }
    
    public static class CourtStats {
        public long totalCourts;
        public long activeCourts;
        public long indoorCourts;
        public long outdoorCourts;
        public long lightedCourts;
        public Map<String, Long> courtsBySurfaceType;
    }
}