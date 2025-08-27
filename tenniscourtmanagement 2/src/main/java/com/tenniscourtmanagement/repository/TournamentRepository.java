package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Tournament;
import com.tenniscourtmanagement.model.TournamentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface TournamentRepository extends JpaRepository<Tournament, Long> {
    Page<Tournament> findByStatus(TournamentStatus status, Pageable pageable);
    
    @Query("SELECT t FROM Tournament t WHERE " +
            "t.startDate >= :startDate AND " +
            "t.startDate <= :endDate")
    Page<Tournament> findTournamentsByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);
    
    @Query("SELECT t FROM Tournament t WHERE " +
            "LOWER(t.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(t.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Tournament> searchTournaments(@Param("query") String query, Pageable pageable);
    
    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END " +
            "FROM Tournament t JOIN t.participants p WHERE " +
            "t.id = :tournamentId AND p.id = :playerId")
    boolean isPlayerRegistered(@Param("tournamentId") Long tournamentId, 
                             @Param("playerId") Long playerId);
}