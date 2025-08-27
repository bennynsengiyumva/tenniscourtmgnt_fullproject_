package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.TournamentCreateRequest;
import com.tenniscourtmanagement.dto.response.TournamentResponse;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.TournamentRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import com.tenniscourtmanagement.security.UserPrincipal;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TournamentService {
    
    private final TournamentRepository tournamentRepository;
    private final UserRepository userRepository;
    private final PaymentService paymentService;
    private final ModelMapper modelMapper;
    
    @Transactional
    public TournamentResponse createTournament(TournamentCreateRequest request) {
        // Only admins can create tournaments - this will be enforced at controller level
        Tournament tournament = modelMapper.map(request, Tournament.class);
        
        // Validate dates
        if (tournament.getStartDate().isBefore(LocalDateTime.now())) {
            throw new CustomException("Start date cannot be in the past");
        }
        if (tournament.getEndDate().isBefore(tournament.getStartDate())) {
            throw new CustomException("End date must be after start date");
        }
        if (tournament.getRegistrationDeadline().isAfter(tournament.getStartDate())) {
            throw new CustomException("Registration deadline must be before tournament start");
        }
        
        tournament.setStatus(TournamentStatus.UPCOMING);
        Tournament savedTournament = tournamentRepository.save(tournament);
        return convertToResponse(savedTournament);
    }
    
    public Page<TournamentResponse> getAllTournaments(Pageable pageable) {
        return tournamentRepository.findAll(pageable)
                .map(this::convertToResponse);
    }
    
    public Page<TournamentResponse> searchTournaments(String query, Pageable pageable) {
        return tournamentRepository.searchTournaments(query, pageable)
                .map(this::convertToResponse);
    }
    
    public Page<TournamentResponse> getUpcomingTournaments(Pageable pageable) {
        return tournamentRepository.findByStatus(TournamentStatus.UPCOMING, pageable)
                .map(this::convertToResponse);
    }
    
    public TournamentResponse getTournamentById(Long id) {
        Tournament tournament = tournamentRepository.findById(id)
                .orElseThrow(() -> new CustomException("Tournament not found"));
        return convertToResponse(tournament);
    }
    
    public List<UserResponse> getTournamentParticipants(Long tournamentId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new CustomException("Tournament not found"));
        
        return tournament.getParticipants().stream()
                .map(user -> modelMapper.map(user, UserResponse.class))
                .collect(Collectors.toList());
    }
    
    @Transactional
    public String registerForTournament(Long tournamentId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User player = userRepository.findById(principal.getId())
                .orElseThrow(() -> new CustomException("User not found"));

        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new CustomException("Tournament not found"));

        // Check if already registered
        if (tournament.getParticipants().contains(player)) {
            throw new CustomException("You are already registered for this tournament");
        }

        // Check if registration is still open
        if (LocalDateTime.now().isAfter(tournament.getRegistrationDeadline())) {
            throw new CustomException("Registration for this tournament is closed");
        }

        // Check if tournament is full
        if (tournament.getParticipants().size() >= tournament.getMaxParticipants()) {
            throw new CustomException("Tournament is already full");
        }

        // Return success message (actual payment will be handled separately)
        return "Please proceed to payment to complete your registration";
    }
    @Transactional
    public String confirmPaymentAndRegister(Long tournamentId, Long playerId, String paymentId) {
        // Verify payment was successful
        boolean paymentVerified = paymentService.verifyPayment(paymentId);
        
        if (!paymentVerified) {
            throw new CustomException("Payment verification failed");
        }
        
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new CustomException("Tournament not found"));
        
        User player = userRepository.findById(playerId)
                .orElseThrow(() -> new CustomException("Player not found"));
        
        tournament.getParticipants().add(player);
        tournamentRepository.save(tournament);
        
        return "Successfully registered for tournament";
    }
    
    private TournamentResponse convertToResponse(Tournament tournament) {
        TournamentResponse response = modelMapper.map(tournament, TournamentResponse.class);
        response.setCurrentParticipants(tournament.getParticipants().size());
        return response;
    }
    @Transactional
    public String cancelRegistration(Long tournamentId, Long playerId) {
        Tournament tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new CustomException("Tournament not found"));
        
        User player = userRepository.findById(playerId)
                .orElseThrow(() -> new CustomException("Player not found"));
        
        if (!tournament.getParticipants().remove(player)) {
            throw new CustomException("Player was not registered for this tournament");
        }
        
        tournamentRepository.save(tournament);
        
        // Optionally: Process refund if needed
        // paymentService.processRefund(tournamentId, playerId);
        
        return "Successfully canceled tournament registration";
    }
}