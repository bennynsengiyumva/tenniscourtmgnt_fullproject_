package com.tenniscourtmanagement.service;

import com.tenniscourtmanagement.controller.CourtController.CourtStats;
import com.tenniscourtmanagement.dto.response.CourtResponse;
import com.tenniscourtmanagement.exception.CustomException;
import com.tenniscourtmanagement.model.Court;
import com.tenniscourtmanagement.repository.CourtRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;




@Service
@RequiredArgsConstructor
public class CourtService {
    
    private final CourtRepository courtRepository;
    private final ModelMapper modelMapper;
    
    public Page<CourtResponse> getAllCourts(Pageable pageable) {
        return courtRepository.findAll(pageable)
                .map(court -> modelMapper.map(court, CourtResponse.class));
    }
    
    public Page<CourtResponse> searchCourts(String query, Pageable pageable) {
        return courtRepository.searchCourts(query, pageable)
                .map(court -> modelMapper.map(court, CourtResponse.class));
    }
    
    public CourtResponse getCourtById(Long id) {
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> new CustomException("Court not found"));
        return modelMapper.map(court, CourtResponse.class);
    }
    
    @Transactional
    public CourtResponse createCourt(Court court) {
        if (courtRepository.existsByName(court.getName())) {
            throw new CustomException("Court with this name already exists");
        }
        
        Court savedCourt = courtRepository.save(court);
        return modelMapper.map(savedCourt, CourtResponse.class);
    }
    
    @Transactional
    public CourtResponse updateCourt(Long id, Court courtDetails) {
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> new CustomException("Court not found"));
        
        // Name update check
        if (courtDetails.getName() != null && !courtDetails.getName().equals(court.getName())) {
            if (courtRepository.existsByName(courtDetails.getName())) {
                throw new CustomException("Court with this name already exists");
            }
            court.setName(courtDetails.getName());
        }
        
        // Update other fields
        if (courtDetails.getSurfaceType() != null) {
            court.setSurfaceType(courtDetails.getSurfaceType());
        }
        
        // For primitive booleans, we don't need null checks
        court.setIndoor(courtDetails.isIndoor());
        court.setLighted(courtDetails.isLighted());
        
        if (courtDetails.getHourlyRate() != 0) {
            court.setHourlyRate(courtDetails.getHourlyRate());
        }
        
        if (courtDetails.getMaintenanceNotes() != null) {
            court.setMaintenanceNotes(courtDetails.getMaintenanceNotes());
        }
        
        if (courtDetails.getLastMaintenanceDate() != null) {
            court.setLastMaintenanceDate(courtDetails.getLastMaintenanceDate());
        }
        
        if (courtDetails.getNextMaintenanceDate() != null) {
            court.setNextMaintenanceDate(courtDetails.getNextMaintenanceDate());
        }
        
        Court updatedCourt = courtRepository.save(court);
        return modelMapper.map(updatedCourt, CourtResponse.class);
    }
    
    @Transactional
    public String deleteCourt(Long id) {
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> new CustomException("Court not found"));
        
        courtRepository.delete(court);
        return "Court deleted successfully";
    }
    
    @Transactional
    public String toggleCourtStatus(Long id) {
        Court court = courtRepository.findById(id)
                .orElseThrow(() -> new CustomException("Court not found"));
        
        court.setActive(!court.isActive());
        courtRepository.save(court);
        
        return court.isActive() ? "Court activated" : "Court deactivated";
    }
    
    public List<CourtResponse> findAvailableCourts(LocalDateTime startTime, LocalDateTime endTime) {
        return courtRepository.findAvailableCourts(startTime, endTime).stream()
                .map(court -> modelMapper.map(court, CourtResponse.class))
                .collect(Collectors.toList());
    }
    
    public List<CourtResponse> getAllActiveCourts() {
        return courtRepository.findAllActiveCourts().stream()
                .map(court -> modelMapper.map(court, CourtResponse.class))
                .collect(Collectors.toList());
    }
    public List<CourtResponse> getCourtsNeedingMaintenance() {
    return courtRepository.findByNextMaintenanceDateBefore(LocalDateTime.now()).stream()
            .map(court -> modelMapper.map(court, CourtResponse.class))
            .collect(Collectors.toList());
}

public CourtStats getCourtStatistics() {
    CourtStats stats = new CourtStats();
    stats.totalCourts = courtRepository.count();
    stats.activeCourts = courtRepository.countByIsActive(true);
    stats.indoorCourts = courtRepository.countByIsIndoor(true);
    stats.outdoorCourts = courtRepository.countByIsIndoor(false);
    stats.lightedCourts = courtRepository.countByIsLighted(true);
    
    // Group by surface type
    stats.courtsBySurfaceType = courtRepository.findAll().stream()
            .collect(Collectors.groupingBy(
                Court::getSurfaceType,
                Collectors.counting()
            ));
    
    return stats;
}
}