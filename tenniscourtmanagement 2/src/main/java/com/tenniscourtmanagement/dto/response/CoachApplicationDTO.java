package com.tenniscourtmanagement.dto.response;

import com.tenniscourtmanagement.model.CoachApplication;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CoachApplicationDTO {
    private Long id;
    private String playerName;
    private String certification;
    private String experience;
    private String status;

    public static CoachApplicationDTO fromEntity(CoachApplication app) {
        return new CoachApplicationDTO(
                app.getId(),
                app.getPlayer().getFullName(),
                app.getCertification(),
                app.getExperience(),
                app.getStatus().name()
        );
    }
}

