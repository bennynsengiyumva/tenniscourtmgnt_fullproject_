package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Coach;
import com.tenniscourtmanagement.model.CoachAvailability;
import com.tenniscourtmanagement.model.DayOfWeek;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface CoachAvailabilityRepository extends JpaRepository<CoachAvailability, Long> {
    
    List<CoachAvailability> findByCoachAndDayOfWeek(Coach coach, DayOfWeek dayOfWeek);
    
    Page<CoachAvailability> findByCoach(Coach coach, Pageable pageable);
    
    @Query("SELECT a FROM CoachAvailability a WHERE a.coach.id = :coachId AND a.dayOfWeek = :dayOfWeek")
    List<CoachAvailability> findByCoachIdAndDayOfWeek(@Param("coachId") Long coachId, 
                                                    @Param("dayOfWeek") DayOfWeek dayOfWeek);
}