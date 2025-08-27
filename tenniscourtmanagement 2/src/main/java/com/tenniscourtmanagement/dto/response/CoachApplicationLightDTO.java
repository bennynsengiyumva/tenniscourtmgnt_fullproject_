package com.tenniscourtmanagement.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class CoachApplicationLightDTO {
    private Long id;
    private String email;
    private String fullName;
    private String certification;
    private String experience;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
