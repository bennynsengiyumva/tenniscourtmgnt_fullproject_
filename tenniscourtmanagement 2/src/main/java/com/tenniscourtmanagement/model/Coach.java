package com.tenniscourtmanagement.model;

import jakarta.persistence.*;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Entity
@DiscriminatorValue("COACH")
public class Coach extends User {
    
    // All coach-specific fields are inherited from User class
    // No need to duplicate them here
    
    // You can add coach-specific business logic methods here if needed
    public boolean isAvailableForBooking() {
        return this.isEnabled() && this.isApproved();
    }
    
    // Override to ensure compatibility with parent class
    @Override
    public Boolean isApproved() {
        return super.isApproved();
    }
}