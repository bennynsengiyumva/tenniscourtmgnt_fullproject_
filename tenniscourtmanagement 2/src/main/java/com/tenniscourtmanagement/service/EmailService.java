package com.tenniscourtmanagement.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import lombok.extern.slf4j.Slf4j;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@Slf4j
@ConditionalOnProperty(name = "app.email.mock", havingValue = "false", matchIfMissing = true)
public class EmailService {
    
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    
    @Value("${app.email.from}")
    private String fromEmail;
    
    @Value("${app.baseUrl}")
    private String baseUrl;
    
    public EmailService(JavaMailSender mailSender, TemplateEngine templateEngine) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }
    
    // Generic send email method (required by AuthService)
    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            
            mailSender.send(message);
            log.info("Email sent successfully to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to: {}", to, e);
            throw new RuntimeException("Failed to send email", e);
        }
    }
    
    // Required by AuthService
    public void sendVerificationEmail(String email, String code) {
        String subject = "Confirm Your Email Address";
        String body = "Please use the following OTP to confirm your email address: " + code + 
                     "\n\nThis code will expire in 10 minutes.";
        sendEmail(email, subject, body);
    }
    
    // Required by AuthService  
    public void sendPasswordResetEmail(String email, String code) {
        String subject = "Password Reset Request";
        String body = "Please use the following OTP to reset your password: " + code + 
                     "\n\nThis code will expire in 10 minutes." +
                     "\n\nIf you didn't request this, please ignore this email.";
        sendEmail(email, subject, body);
    }
    
    // Existing methods (keeping for backward compatibility)
    public void sendRegistrationConfirmationEmail(String toEmail, String otp) {
        sendVerificationEmail(toEmail, otp);
    }
    
    public void sendTwoFactorAuthEmail(String toEmail, String otp) {
        String subject = "Two-Factor Authentication Code";
        String text = "Your two-factor authentication code is: " + otp;
        sendEmail(toEmail, subject, text);
    }
    
    public void sendBookingConfirmationEmail(String toEmail, String bookingDetails) {
        Context context = new Context();
        context.setVariable("bookingDetails", bookingDetails);
        
        String htmlContent = templateEngine.process("booking-confirmation", context);
        
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Booking Confirmation");
            helper.setText(htmlContent, true);
            
            mailSender.send(mimeMessage);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }
    
    public void sendTournamentRegistrationEmail(String toEmail, String tournamentDetails) {
        Context context = new Context();
        context.setVariable("tournamentDetails", tournamentDetails);
        
        String htmlContent = templateEngine.process("tournament-registration", context);
        
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Tournament Registration Confirmation");
            helper.setText(htmlContent, true);
            
            mailSender.send(mimeMessage);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }
 public void sendLoginOTPEmail(String email, String otp) {
    String subject = "Your Login OTP Code";
    String body = "You are attempting to log in to your Tennis Court Management account.\n\n"
                + "Please use the following One-Time Password (OTP) to complete your login:\n\n"
                + otp + "\n\n"
                + "This code will expire in 10 minutes.\n\n"
                + "If you didn't request this, please secure your account immediately.";
    
    sendEmail(email, subject, body);
}
// Add to EmailService
public void sendCoachApprovalEmail(String toEmail, String firstName, String email, String password) {
    Context context = new Context();
    context.setVariable("firstName", firstName);
    context.setVariable("email", email);
    context.setVariable("password", password);
    
    String htmlContent = templateEngine.process("coach-approval", context);
    
    try {
        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(toEmail);
        helper.setSubject("Welcome to Our Coaching Team!");
        helper.setText(htmlContent, true);
        
        mailSender.send(mimeMessage);
    } catch (MessagingException e) {
        throw new RuntimeException("Failed to send email", e);
    }
}
}