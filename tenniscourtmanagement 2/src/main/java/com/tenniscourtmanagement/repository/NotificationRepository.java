package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.Notification;
import com.tenniscourtmanagement.model.User;

import jakarta.transaction.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Get all notifications for a user (paginated)
    Page<Notification> findByUser(User user, Pageable pageable);

    // Get notifications by read status (paginated)
    Page<Notification> findByUserAndIsRead(User user, boolean isRead, Pageable pageable);

    // Search notifications (paginated)
    @Query("SELECT n FROM Notification n WHERE " +
           "n.user = :user AND " +
           "(LOWER(n.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(n.message) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Notification> searchUserNotifications(
        @Param("user") User user,
        @Param("query") String query,
        Pageable pageable
    );

    // Get unread notifications (non-paginated)
    List<Notification> findByUserAndIsRead(User user, boolean isRead);

    // Count unread notifications
    long countByUserAndIsRead(User user, boolean isRead);

    // Native query to insert a notification (optional)
    @Modifying
    @Transactional
    @Query(value = "INSERT INTO notifications (user_id, title, message) VALUES (:userId, :title, :message)", nativeQuery = true)
    void createNotification(@Param("userId") Long userId, @Param("title") String title, @Param("message") String message);
}
