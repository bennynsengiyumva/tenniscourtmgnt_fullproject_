package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.response.TournamentResponse;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.service.TournamentService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/tournaments")
@RequiredArgsConstructor
public class TournamentController {
    
    private final TournamentService tournamentService;
    
    @GetMapping
    public ResponseEntity<Page<TournamentResponse>> getAllTournaments(Pageable pageable) {
        return ResponseEntity.ok(tournamentService.getAllTournaments(pageable));
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<TournamentResponse>> searchTournaments(
            @RequestParam String query, 
            Pageable pageable) {
        return ResponseEntity.ok(tournamentService.searchTournaments(query, pageable));
    }
    
    @GetMapping("/upcoming")
    public ResponseEntity<Page<TournamentResponse>> getUpcomingTournaments(Pageable pageable) {
        return ResponseEntity.ok(tournamentService.getUpcomingTournaments(pageable));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<TournamentResponse> getTournamentById(@PathVariable Long id) {
        return ResponseEntity.ok(tournamentService.getTournamentById(id));
    }
    
    @GetMapping("/{id}/participants")
    public ResponseEntity<List<UserResponse>> getTournamentParticipants(@PathVariable Long id) {
        return ResponseEntity.ok(tournamentService.getTournamentParticipants(id));
    }
}