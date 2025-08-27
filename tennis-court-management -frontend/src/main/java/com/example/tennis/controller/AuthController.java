package com.example.tennis.controller;

import com.example.tennis.dto.request.LoginRequest;
import com.example.tennis.dto.request.RegisterRequest;
import com.example.tennis.dto.request.PasswordResetRequest;
import com.example.tennis.dto.response.AuthResponse;
import com.example.tennis.dto.response.LoginResponse;
import com.example.tennis.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    /**
     * Perform login and initiate 2FA if enabled.
     */
    @PostMapping("/login")
    public ResponseEntity<String> login(@Valid @RequestBody LoginRequest loginRequest) {
        String response = authService.login(loginRequest);
        return ResponseEntity.ok(response);
    }

    /**
     * Verify login OTP (if you're using OTP for login)
     */
  @PostMapping("/verify-login")
public ResponseEntity<AuthResponse> verifyLogin(
        @RequestParam String email,
        @RequestParam String code) {
    LoginResponse loginResponse = authService.verifyLoginOTP(email, code);
    AuthResponse authResponse = new AuthResponse(
        loginResponse.getToken(),
        null, // or actual user ID if available
        false // or actual 2FA status
    );
    return ResponseEntity.ok(authResponse);
}

    /**
     * Verify 2FA code sent to email or app.
     */
    @PostMapping("/verify-two-factor")
    public ResponseEntity<AuthResponse> verifyTwoFactor(
            @RequestParam String email,
            @RequestParam String code) {
        return ResponseEntity.ok(authService.verifyTwoFactor(email, code));
    }

    /**
     * Register new player (public endpoint).
     */
    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest registerRequest) {
        authService.register(registerRequest);
        return ResponseEntity.ok("Registration successful. Please check your email for the verification code.");
    }

    /**
     * Verify registration email with code.
     */
    @PostMapping("/verify-registration")
    public ResponseEntity<String> verifyRegistration(
            @RequestParam String email,
            @RequestParam String code) {
        authService.verifyRegistration(email, code);
        return ResponseEntity.ok("Account verified successfully.");
    }

    /**
     * Start password reset flow (send code).
     */
    @PostMapping("/initiate-password-reset")
    public ResponseEntity<String> initiatePasswordReset(@RequestParam String email) {
        authService.initiatePasswordReset(email);
        return ResponseEntity.ok("Password reset code sent to email.");
    }

/**
 * Resend verification OTP for registration
 */
@PostMapping("/resend-verification")
public ResponseEntity<String> resendVerificationOtp(@RequestParam String email) {
    authService.resendVerificationOtp(email);
    return ResponseEntity.ok("New verification OTP sent to your email");
}

    /**
     * Complete password reset with code and new password.
     */
    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@Valid @RequestBody PasswordResetRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok("Password has been reset successfully.");
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        // This endpoint is handled by the SecurityConfig and JwtTokenProvider
        // It will return the UserPrincipal details if authenticated
        return ResponseEntity.ok(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
    }
}
