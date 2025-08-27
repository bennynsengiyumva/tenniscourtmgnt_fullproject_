package com.tenniscourtmanagement.repository;
import com.tenniscourtmanagement.model.Coach;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CoachRepository extends JpaRepository<Coach, Long> {
    
    @Query("SELECT c FROM Coach c JOIN FETCH c.roles WHERE c.id = :id")
    Optional<Coach> findByIdWithRoles(@Param("id") Long id);
    
    Page<Coach> findByApproved(boolean approved, Pageable pageable);
}