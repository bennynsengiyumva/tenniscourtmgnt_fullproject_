package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.response.NotificationResponse;
import com.tenniscourtmanagement.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/user/{userId}")
    @PreAuthorize("#userId == principal.id")
    public ResponseEntity<Page<NotificationResponse>> getUserNotifications(
            @PathVariable Long userId,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(notificationService.getUserNotifications(userId, pageable));
    }

    @GetMapping("/user/{userId}/search")
    @PreAuthorize("#userId == principal.id")
    public ResponseEntity<Page<NotificationResponse>> searchUserNotifications(
            @PathVariable Long userId,
            @RequestParam String query,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(notificationService.searchUserNotifications(userId, query, pageable));
    }

    @PutMapping("/{notificationId}/read")
    @PreAuthorize("@notificationSecurity.isNotificationOwner(authentication, #notificationId)")
    public ResponseEntity<String> markNotificationAsRead(@PathVariable Long notificationId) {
        return ResponseEntity.ok(notificationService.markNotificationAsRead(notificationId));
    }

    @PutMapping("/user/{userId}/read-all")
    @PreAuthorize("#userId == principal.id")
    public ResponseEntity<String> markAllNotificationsAsRead(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.markAllNotificationsAsRead(userId));
    }

    @GetMapping("/user/{userId}/unread-count")
    @PreAuthorize("#userId == principal.id")
    public ResponseEntity<Long> getUnreadNotificationCount(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.getUnreadNotificationCount(userId));
    }
}