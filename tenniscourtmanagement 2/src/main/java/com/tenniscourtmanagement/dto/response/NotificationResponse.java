package com.tenniscourtmanagement.dto.response;

import com.tenniscourtmanagement.model.NotificationType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class NotificationResponse {
    private Long id;
    private String message;
    private NotificationType type;
    private Boolean isRead;
    private LocalDateTime createdAt;
    private UserResponse user;
}