package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.dto.request.LoginRequest;
import com.tenniscourtmanagement.dto.request.RegisterRequest;
import com.tenniscourtmanagement.dto.request.PasswordResetRequest;
import com.tenniscourtmanagement.dto.response.AuthResponse;
import com.tenniscourtmanagement.dto.response.LoginResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.*;
import com.tenniscourtmanagement.repository.RoleRepository;
import com.tenniscourtmanagement.repository.UserRepository;
import com.tenniscourtmanagement.security.JwtTokenProvider;
import com.tenniscourtmanagement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.annotation.PostConstruct;
import com.tenniscourtmanagement.repository.CoachApplicationRepository;

import java.time.Duration;
import java.util.UUID;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final OTPService otpService;
    private final EmailService emailService;
    private final ModelMapper modelMapper;
    private final CoachApplicationRepository coachApplicationRepository;

    
    // Rate limiting storage
    private final ConcurrentMap<String, LocalDateTime> lastResendTimes = new ConcurrentHashMap<>();
    
    @Value("${app.otp.resend.minutes:2}")
    private int resendCooldownMinutes;

    @PostConstruct
    @Transactional
    public void createDefaultAdminAccount() {
        try {
            if (!userRepository.existsByEmail("nsengiyumvabenny1@gmail.com")) {
                User admin = new User();
                admin.setFirstName("NSENGIYUMVA");
                admin.setLastName("BENNY");
                admin.setEmail("nsengiyumvabenny1@gmail.com");
                admin.setPassword(passwordEncoder.encode("Admin@123"));
                admin.setPhoneNumber("000-000-0000");
                admin.setEnabled(true);
                admin.setAddress("System Address");
                admin.setCity("System City");
                admin.setCountry("System Country");
                admin.setCreatedAt(LocalDateTime.now());
                admin.setUpdatedAt(LocalDateTime.now());

                Role adminRole = roleRepository.findByName(ERole.ROLE_ADMIN)
                    .orElseGet(() -> {
                        Role role = new Role(ERole.ROLE_ADMIN);
                        return roleRepository.save(role);
                    });
                
                admin.setRoles(Collections.singleton(adminRole));
                userRepository.save(admin);
                System.out.println("🚀 Default Admin account created successfully");
            }
        } catch (Exception e) {
            System.err.println("⚠️ Failed to create admin account: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public String login(LoginRequest loginRequest) {
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new CustomException("Invalid email or password"));

        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            throw new CustomException("Invalid email or password");
        }

    

        String otp = otpService.generateOTP(user.getEmail(), OTPType.LOGIN);
        emailService.sendLoginOTPEmail(user.getEmail(), otp);

        return "OTP sent to your email. Please verify to complete login.";
    }

    public LoginResponse verifyLoginOTP(String email, String otpCode) {
        if (otpService.validateOTP(email, otpCode, OTPType.LOGIN)) {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new CustomException("User not found"));

            String jwtToken = tokenProvider.generateToken(
                new UsernamePasswordAuthenticationToken(
                    UserPrincipal.create(user), 
                    null, 
                    UserPrincipal.create(user).getAuthorities()
                )
            );

            return new LoginResponse(jwtToken, "Login successful");
        } else {
            throw new CustomException("Invalid or expired OTP");
        }
    }

    public AuthResponse verifyTwoFactor(String email, String code) {
        if (otpService.validateOTP(email, code, OTPType.TWO_FACTOR)) {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new CustomException("User not found"));

            Authentication authentication = new UsernamePasswordAuthenticationToken(
                    UserPrincipal.create(user), null, UserPrincipal.create(user).getAuthorities());

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = tokenProvider.generateToken(authentication);
            return new AuthResponse(jwt, user.getId(), false);
        }
        throw new CustomException("Invalid or expired verification code");
    }

    @Transactional
    public String resendVerificationOtp(String email) {
        // Rate limiting check
        if (lastResendTimes.containsKey(email)) {
            LocalDateTime lastResend = lastResendTimes.get(email);
            if (Duration.between(lastResend, LocalDateTime.now()).toMinutes() < resendCooldownMinutes) {
                throw new CustomException("Please wait " + resendCooldownMinutes + " minutes before requesting a new OTP");
            }
        }

        // Check if user exists
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException("User not found with email: " + email));
        
        // Check if already verified
        if (user.isEnabled()) {
            throw new CustomException("Account is already verified");
        }
        
        // Generate new OTP
        String otp = otpService.generateOTP(user.getEmail(), OTPType.REGISTRATION);
        
        // Send new OTP email
        emailService.sendRegistrationConfirmationEmail(user.getEmail(), otp);
        
        // Update last resend time
        lastResendTimes.put(email, LocalDateTime.now());
        
        return "New verification OTP sent to your email";
    }

    @Transactional
    public String register(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new CustomException("Email is already in use");
        }
        
        if (registerRequest.getPhoneNumber() != null && 
            userRepository.existsByPhoneNumber(registerRequest.getPhoneNumber())) {
            throw new CustomException("Phone number is already in use");
        }

        User user = modelMapper.map(registerRequest, User.class);
        user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
        user.setEnabled(false);

        Role playerRole = roleRepository.findByName(ERole.ROLE_PLAYER)
                .orElseThrow(() -> new CustomException("Player Role not set"));
        user.setRoles(Collections.singleton(playerRole));

        userRepository.save(user);

        String otp = otpService.generateOTP(user.getEmail(), OTPType.REGISTRATION);
        emailService.sendRegistrationConfirmationEmail(user.getEmail(), otp);

        return "Registration successful. Please check your email for verification code.";
    }

    @Transactional
    public String verifyRegistration(String email, String code) {
        if (otpService.validateOTP(email, code, OTPType.REGISTRATION)) {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new CustomException("User not found"));

            user.setEnabled(true);
            userRepository.save(user);
            return "Email verified successfully. You can now login.";
        }
        throw new CustomException("Invalid or expired verification code");
    }

    public String initiatePasswordReset(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException("User not found with email: " + email));

        String otp = otpService.generateOTP(user.getEmail(), OTPType.PASSWORD_RESET);
        emailService.sendPasswordResetEmail(user.getEmail(), otp);

        return "Password reset instructions sent to your email";
    }

    @Transactional
    public String resetPassword(PasswordResetRequest request) {
        if (otpService.validateOTP(request.getEmail(), request.getCode(), OTPType.PASSWORD_RESET)) {
            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new CustomException("User not found"));

            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);

            return "Password reset successfully";
        }
        throw new CustomException("Invalid or expired reset token");
    }

   @Transactional
public String createCoach(RegisterRequest request) {
    // Only admin can create coaches - this should be enforced in controller
    User user = modelMapper.map(request, User.class);
    user.setPassword(passwordEncoder.encode(request.getPassword()));
    user.setEnabled(true); // Enabled immediately since admin is creating
    
    Role coachRole = roleRepository.findByName(ERole.ROLE_COACH)
            .orElseThrow(() -> new CustomException("Coach Role not set"));
    user.setRoles(Collections.singleton(coachRole));
    
    userRepository.save(user);
    return "Coach account created successfully.";
}
// Add new staff creation methods
public String createHrStaff(RegisterRequest request) {
    return createStaffWithRole(request, ERole.ROLE_HR_STAFF);
}

public String createSchedulingStaff(RegisterRequest request) {
    return createStaffWithRole(request, ERole.ROLE_SCHEDULING_STAFF);
}

public String createOperationsManager(RegisterRequest request) {
    return createStaffWithRole(request, ERole.ROLE_OPERATIONS_MANAGER);
}

private String createStaffWithRole(RegisterRequest request, ERole role) {
    User user = modelMapper.map(request, User.class);
    user.setPassword(passwordEncoder.encode(request.getPassword()));
    user.setEnabled(true);
    
    Role staffRole = roleRepository.findByName(role)
            .orElseThrow(() -> new CustomException(role.name() + " role not found"));
    user.setRoles(Collections.singleton(staffRole));
    
    userRepository.save(user);
    return role.name() + " account created successfully.";
}
public AuthResponse getCurrentUserInfo() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication == null || !authentication.isAuthenticated() || authentication.getPrincipal() == "anonymousUser") {
        throw new CustomException("No authenticated user found");
    }

    UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
    User user = userRepository.findById(userPrincipal.getId())
            .orElseThrow(() -> new CustomException("User not found"));

    String jwt = tokenProvider.generateToken(authentication);
    return new AuthResponse(jwt, user.getId(), !user.isEnabled());
}
@Transactional
public String createApprovedCoach(Long applicationId) {
    CoachApplication application = coachApplicationRepository.findById(applicationId)
            .orElseThrow(() -> new CustomException("Application not found"));

    if (application.getStatus() != CoachApplication.ApplicationStatus.APPROVED) {
        throw new CustomException("Application is not approved");
    }

    // Generate random password
    String tempPassword = UUID.randomUUID().toString().substring(0, 8);

    // Create coach account
    User coach = application.getPlayer();
    coach.setPassword(passwordEncoder.encode(tempPassword));

    Role coachRole = roleRepository.findByName(ERole.ROLE_COACH)
            .orElseThrow(() -> new CustomException("Coach Role not set"));
    coach.getRoles().add(coachRole);

    userRepository.save(coach);

    // Send welcome email with credentials
    emailService.sendCoachApprovalEmail(
            coach.getEmail(),
            coach.getFirstName(),
            coach.getEmail(),
            tempPassword
    );

    return "Coach account created successfully. Credentials sent to email.";
}
}