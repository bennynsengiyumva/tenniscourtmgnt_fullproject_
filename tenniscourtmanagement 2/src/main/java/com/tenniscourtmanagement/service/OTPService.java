package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.model.OTP;
import com.tenniscourtmanagement.model.OTPType;
import com.tenniscourtmanagement.repository.OTPRepository;
import lombok.RequiredArgsConstructor;
import org.apache.commons.lang3.RandomStringUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OTPService {
    
    private final OTPRepository otpRepository;
    
    @Transactional
    public String generateOTP(String email, OTPType type) {
        // Invalidate any existing OTPs for this email and type
        otpRepository.findByEmailAndTypeAndUsedFalseAndExpiryTimeAfter(
                email, type, LocalDateTime.now())
                .ifPresent(otp -> {
                    otp.setUsed(true);
                    otpRepository.save(otp);
                });
        
        // Generate new OTP
        String code = RandomStringUtils.randomNumeric(6);
        LocalDateTime expiryTime = LocalDateTime.now().plus(15, ChronoUnit.MINUTES);
        
        OTP otp = new OTP();
        otp.setEmail(email);
        otp.setCode(code);
        otp.setExpiryTime(expiryTime);
        otp.setType(type);
        
        otpRepository.save(otp);
        return code;
    }
    
    @Transactional
    public boolean validateOTP(String email, String code, OTPType type) {
        Optional<OTP> otpOptional = otpRepository.findByEmailAndCodeAndTypeAndUsedFalseAndExpiryTimeAfter(
                email, code, type, LocalDateTime.now());
        
        if (otpOptional.isPresent()) {
            OTP otp = otpOptional.get();
            otp.setUsed(true);
            otpRepository.save(otp);
            return true;
        }
        return false;
    }
    
    public boolean hasActiveOTP(String email, OTPType type) {
        return otpRepository.findByEmailAndTypeAndUsedFalseAndExpiryTimeAfter(
                email, type, LocalDateTime.now()).isPresent();
    }
}