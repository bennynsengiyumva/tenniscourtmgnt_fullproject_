package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Court;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;


import java.time.LocalDateTime;
import java.util.List;
@Repository
public interface CourtRepository extends JpaRepository<Court, Long> {
    @Query("SELECT c FROM Court c WHERE c.isActive = true")
    List<Court> findAllActiveCourts();
    
    @Query("SELECT c FROM Court c WHERE " +
            "LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(c.surfaceType) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Court> searchCourts(@Param("query") String query);
    
    @Query("SELECT c FROM Court c WHERE " +
            "LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(c.surfaceType) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Court> searchCourts(@Param("query") String query, Pageable pageable);
    
    @Query("SELECT c FROM Court c WHERE c.id NOT IN " +
            "(SELECT b.court.id FROM Booking b WHERE " +
            "((b.startTime <= :endTime AND b.endTime >= :startTime) AND b.status = 'CONFIRMED'))")
    List<Court> findAvailableCourts(@Param("startTime") LocalDateTime startTime, 
                                  @Param("endTime") LocalDateTime endTime);
    
    boolean existsByName(String name);
    long countByIsActive(boolean isActive);
long countByNextMaintenanceDateBefore(LocalDateTime date);
List<Court> findByNextMaintenanceDateBefore(LocalDateTime date);
long countByIsIndoor(boolean isIndoor);
long countByIsLighted(boolean isLighted);

}