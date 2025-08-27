// src/main/java/com/tenniscourtmanagement/dto/request/CoachApplicationRequest.java
package com.tenniscourtmanagement.dto.request;

import lombok.Data;

@Data
public class CoachApplicationRequest {
    private String certification;
    private String experience;
    private boolean letterGenerated;
    private boolean hrSigned;
    private boolean operationsSigned;
    private String letterUrl; // Optional

}
