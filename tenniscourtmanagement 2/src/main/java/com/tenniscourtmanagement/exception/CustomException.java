package com.tenniscourtmanagement.exception;

public class CustomException extends RuntimeException {
    
    public CustomException(String message) {
        super(message);
    }
    // ResourceNotFoundException.java
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}

// ConflictException.java
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
}