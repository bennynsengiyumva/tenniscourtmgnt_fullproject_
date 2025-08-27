package com.tenniscourtmanagement.repository;

import com.tenniscourtmanagement.model.OTP;
import com.tenniscourtmanagement.model.OTPType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OTPRepository extends JpaRepository<OTP, Long> {
    Optional<OTP> findByEmailAndCodeAndTypeAndUsedFalseAndExpiryTimeAfter(
            String email, String code, OTPType type, LocalDateTime now);
    
    Optional<OTP> findByEmailAndTypeAndUsedFalseAndExpiryTimeAfter(
            String email, OTPType type, LocalDateTime now);
}