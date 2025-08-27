package com.example.tennis.controller;

import com.example.tennis.dto.RecentBookingDto;
import com.example.tennis.service.AdminDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/dashboard")
public class AdminDashboardController {

    @Autowired
    private AdminDashboardService adminDashboardService;

    @GetMapping("/recent-bookings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RecentBookingDto>> getRecentBookings() {
        List<RecentBookingDto> recentBookings = adminDashboardService.getRecentBookings();
        return ResponseEntity.ok(recentBookings);
    }

    // You might also have a /stats endpoint here if not already in another controller
    // @GetMapping("/stats")
    // @PreAuthorize("hasRole('ADMIN')")
    // public ResponseEntity<AdminStatsDto> getAdminStats() {
    //     AdminStatsDto stats = adminDashboardService.getAdminStats();
    //     return ResponseEntity.ok(stats);
    // }
}
