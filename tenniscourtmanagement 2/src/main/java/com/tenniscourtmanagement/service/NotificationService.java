package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.response.NotificationResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.NotificationRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
      private final JavaMailSender mailSender;
    
    public Page<NotificationResponse> getUserNotifications(Long userId, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));
        
        return notificationRepository.findByUser(user, pageable)
                .map(notification -> modelMapper.map(notification, NotificationResponse.class));
    }
    
    public Page<NotificationResponse> searchUserNotifications(Long userId, String query, Pageable pageable) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));
        
        return notificationRepository.searchUserNotifications(user, query, pageable)
                .map(notification -> modelMapper.map(notification, NotificationResponse.class));
    }
    
    @Transactional
    public Notification createBookingNotification(User user, Booking booking) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Booking Confirmation");
        notification.setMessage("Your booking for court " + booking.getCourt().getName() + 
                              " on " + booking.getStartTime() + " has been confirmed.");
        notification.setType(NotificationType.BOOKING_CONFIRMATION);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public Notification createBookingUpdateNotification(User user, Booking booking) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Booking Updated");
        notification.setMessage("Your booking for court " + booking.getCourt().getName() + 
                              " has been updated. New time: " + booking.getStartTime());
        notification.setType(NotificationType.BOOKING_UPDATE);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public Notification createBookingCancellationNotification(User user, Booking booking) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Booking Cancelled");
        notification.setMessage("Your booking for court " + booking.getCourt().getName() + 
                              " on " + booking.getStartTime() + " has been cancelled.");
        notification.setType(NotificationType.BOOKING_CANCELLATION);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public Notification createTournamentRegistrationNotification(User user, Tournament tournament) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Tournament Registration");
        notification.setMessage("You have successfully registered for tournament: " + 
                              tournament.getName() + " starting on " + tournament.getStartDate());
        notification.setType(NotificationType.TOURNAMENT_REGISTRATION);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public Notification createTournamentCancellationNotification(User user, Tournament tournament) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Tournament Update");
        notification.setMessage("Your registration for tournament: " + 
                              tournament.getName() + " has been " + 
                              (tournament.getStatus() == TournamentStatus.CANCELLED ? 
                               "cancelled" : "updated"));
        notification.setType(NotificationType.TOURNAMENT_UPDATE);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public Notification createPaymentNotification(User user, Payment payment) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle("Payment Receipt");
        notification.setMessage("Your payment of " + payment.getAmount() + " " + 
                              payment.getCurrency() + " has been processed. Transaction ID: " + 
                              payment.getTransactionId());
        notification.setType(NotificationType.PAYMENT_RECEIPT);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public Notification createSystemNotification(User user, String title, String message) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(NotificationType.SYSTEM_ANNOUNCEMENT);
        return notificationRepository.save(notification);
    }
    
    @Transactional
    public String markNotificationAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new CustomException("Notification not found"));
        
        notification.setRead(true);
        notification.setReadAt(LocalDateTime.now());
        notificationRepository.save(notification);
        return "Notification marked as read";
    }
    
    @Transactional
    public String markAllNotificationsAsRead(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));
        
        List<Notification> unreadNotifications = notificationRepository.findByUserAndIsRead(user, false);
        unreadNotifications.forEach(notification -> {
            notification.setRead(true);
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        });
        
        return "All notifications marked as read";
    }
    
    public long getUnreadNotificationCount(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException("User not found"));
        return notificationRepository.countByUserAndIsRead(user, false);
    }
     public void sendCoachApprovalNotification(User coach) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(coach.getEmail());
        message.setSubject("Your Coach Account Has Been Approved");
        message.setText(String.format(
            "Dear %s %s,\n\n" +
            "We're pleased to inform you that your coach account has been approved!\n" +
            "You can now log in and start accepting bookings.\n\n" +
            "Best regards,\n" +
            "The Tennis Court Management Team",
            coach.getFirstName(),
            coach.getLastName()
        ));
        mailSender.send(message);
    }
    @Transactional
public Notification createNotification(User user, String title, String message) {
    Notification notification = new Notification();
    notification.setUser(user);
    notification.setTitle(title);
    notification.setMessage(message);
    notification.setType(NotificationType.SYSTEM_ANNOUNCEMENT); // or add type as parameter
    notification.setCreatedAt(LocalDateTime.now());
    return notificationRepository.save(notification);
}
}