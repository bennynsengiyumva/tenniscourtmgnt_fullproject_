package com.tenniscourtmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.tenniscourtmanagement")
@EntityScan("com.tenniscourtmanagement.model")
@EnableJpaRepositories("com.tenniscourtmanagement.repository")
public class TenniscourtmanagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(TenniscourtmanagementApplication.class, args);
    }

}
