package com.tenniscourtmanagement.controller;

import com.tenniscourtmanagement.dto.request.LoginRequest;
import com.tenniscourtmanagement.dto.request.RegisterRequest;
import com.tenniscourtmanagement.dto.request.PasswordResetRequest;
import com.tenniscourtmanagement.dto.response.AuthResponse;
import com.tenniscourtmanagement.dto.response.LoginResponse;
import com.tenniscourtmanagement.dto.response.UserResponse;
import com.tenniscourtmanagement.service.AuthService;
import com.tenniscourtmanagement.service.UserService; // ✅ Import UserService
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService; // ✅ Inject UserService

    @PostMapping("/login")
    public ResponseEntity<String> login(@Valid @RequestBody LoginRequest loginRequest) {
        String response = authService.login(loginRequest);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-login")
    public ResponseEntity<AuthResponse> verifyLogin(
            @RequestParam String email,
            @RequestParam String code) {
        LoginResponse loginResponse = authService.verifyLoginOTP(email, code);
        AuthResponse authResponse = new AuthResponse(
                loginResponse.getToken(),
                null,
                false
        );
        return ResponseEntity.ok(authResponse);
    }

    @PostMapping("/verify-two-factor")
    public ResponseEntity<AuthResponse> verifyTwoFactor(
            @RequestParam String email,
            @RequestParam String code) {
        return ResponseEntity.ok(authService.verifyTwoFactor(email, code));
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest registerRequest) {
        authService.register(registerRequest);
        return ResponseEntity.ok("Registration successful. Please check your email for the verification code.");
    }

    @PostMapping("/verify-registration")
    public ResponseEntity<String> verifyRegistration(
            @RequestParam String email,
            @RequestParam String code) {
        authService.verifyRegistration(email, code);
        return ResponseEntity.ok("Account verified successfully.");
    }

    @PostMapping("/initiate-password-reset")
    public ResponseEntity<String> initiatePasswordReset(@RequestParam String email) {
        authService.initiatePasswordReset(email);
        return ResponseEntity.ok("Password reset code sent to email.");
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<String> resendVerificationOtp(@RequestParam String email) {
        authService.resendVerificationOtp(email);
        return ResponseEntity.ok("New verification OTP sent to your email");
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@Valid @RequestBody PasswordResetRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok("Password has been reset successfully.");
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getAuthenticatedUser() {
        return ResponseEntity.ok(userService.getCurrentUser()); // ✅ Works now
    }
}
