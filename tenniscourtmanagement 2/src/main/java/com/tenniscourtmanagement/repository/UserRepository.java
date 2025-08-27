package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.ERole;
import com.tenniscourtmanagement.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // ✅ Custom query to fetch user with roles
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.roles WHERE u.id = :id")
    Optional<User> findByIdWithRoles(@Param("id") Long id);

    // ✅ Paginated fetch of all users with roles
    @Query(value = "SELECT u FROM User u",
           countQuery = "SELECT count(u) FROM User u")
    Page<User> findAllWithRoles(Pageable pageable);

    // ✅ Search by name or email with roles loaded
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.roles WHERE " +
           "LOWER(u.firstName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<User> searchUsersWithRoles(@Param("query") String query);

    // ✅ Get users by specific role
    @Query("SELECT u FROM User u JOIN u.roles r WHERE r.name = :role")
    List<User> findByRole(@Param("role") ERole role);

    // ✅ Count users by role
    long countByRoles_Name(ERole role);
    boolean existsByPhoneNumber(String phoneNumber);
    List<User> findByRoles_Name(ERole roleName);
    

}
