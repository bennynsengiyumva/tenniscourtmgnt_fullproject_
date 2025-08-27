package com.tenniscourtmanagement.dto.response;

import lombok.Data;

@Data
public class AuthResponse {
    private String accessToken;
    private Long userId;
    private boolean twoFactorRequired;
    
    public AuthResponse(String accessToken, Long userId, boolean twoFactorRequired) {
        this.accessToken = accessToken;
        this.userId = userId;
        this.twoFactorRequired = twoFactorRequired;
    }
}