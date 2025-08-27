package com.tenniscourtmanagement.config;

import com.tenniscourtmanagement.model.Notification;
import com.tenniscourtmanagement.repository.NotificationRepository;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationSecurity {

    private final NotificationRepository notificationRepository;

    public boolean isNotificationOwner(Authentication authentication, Long notificationId) {
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        Notification notification = notificationRepository.findById(notificationId).orElse(null);
        return notification != null && notification.getUser().getId().equals(userPrincipal.getId());
    }
}