package com.example.tennis.controller;

import com.example.tennis.dto.PlayerStatsDto;
import com.example.tennis.dto.UpcomingBookingDto;
import com.example.tennis.service.PlayerService; // Assuming you have a PlayerService
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/player/dashboard")
public class PlayerDashboardController {

  private final PlayerService playerService; // Assuming you have a PlayerService

  public PlayerDashboardController(PlayerService playerService) {
      this.playerService = playerService;
  }

  @GetMapping("/stats")
  public ResponseEntity<PlayerStatsDto> getPlayerStats() {
      Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
      if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
          // This should ideally be handled by Spring Security, but as a fallback:
          return ResponseEntity.status(401).body(null); // Return null or an error DTO
      }

      String userEmail = authentication.getName(); // Get the authenticated user's email

      // Fetch stats for the authenticated player
      PlayerStatsDto stats = playerService.getDashboardStatsForPlayer(userEmail); 

      if (stats == null) {
          return ResponseEntity.status(404).body(null); // Return null or an error DTO
      }

      return ResponseEntity.ok(stats);
  }

  @GetMapping("/upcoming-bookings")
  public ResponseEntity<List<UpcomingBookingDto>> getUpcomingBookings() {
      Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
      if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
          return ResponseEntity.status(401).body(null);
      }

      String userEmail = authentication.getName();
      List<UpcomingBookingDto> upcomingBookings = playerService.getUpcomingBookingsForPlayer(userEmail);

      if (upcomingBookings == null || upcomingBookings.isEmpty()) {
          return ResponseEntity.status(200).body(List.of()); // Return empty list if no bookings
      }

      return ResponseEntity.ok(upcomingBookings);
  }
}
