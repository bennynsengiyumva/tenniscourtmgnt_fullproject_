package com.tenniscourtmanagement.config;

import com.tenniscourtmanagement.model.ERole;
import com.tenniscourtmanagement.model.Role;
import com.tenniscourtmanagement.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class DatabaseInitializer {

    private final RoleRepository roleRepository;

    @Bean
    public CommandLineRunner initDatabase() {
        return args -> {
            insertRoleIfNotExists(ERole.ROLE_COACH);
            insertRoleIfNotExists(ERole.ROLE_HR_STAFF);
            insertRoleIfNotExists(ERole.ROLE_PLAYER);
            insertRoleIfNotExists(ERole.ROLE_SCHEDULING_STAFF);
            insertRoleIfNotExists(ERole.ROLE_OPERATIONS_MANAGER);
            insertRoleIfNotExists(ERole.ROLE_RECEPTIONIST);
            System.out.println("Roles inserted if not present.");
        };
    }

    private void insertRoleIfNotExists(ERole roleName) {
        if (!roleRepository.existsByName(roleName)) {
            roleRepository.save(new Role(roleName));
        }
    }
}
