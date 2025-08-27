package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Feedback;
import com.tenniscourtmanagement.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    Page<Feedback> findByUser(User user, Pageable pageable);
    Page<Feedback> findByCoach(User coach, Pageable pageable);
    
    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.coach = :coach")
    Double calculateAverageRatingForCoach(@Param("coach") User coach);
    
    @Query("SELECT f FROM Feedback f WHERE " +
            "LOWER(f.user.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(f.user.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(f.coach.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(f.coach.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
            "LOWER(f.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Feedback> searchFeedback(@Param("query") String query, Pageable pageable);
   
     @Query("SELECT f.coach as coach, AVG(f.rating) as averageRating " +
           "FROM Feedback f " +
           "WHERE f.coach IS NOT NULL " +
           "GROUP BY f.coach " +
           "ORDER BY averageRating DESC")
    Page<CoachRatingProjection> findTopRatedCoaches(Pageable pageable);
        
    
    // Define projection interface
    interface CoachRatingProjection {
        User getCoach();
        Double getAverageRating();
    }
}
