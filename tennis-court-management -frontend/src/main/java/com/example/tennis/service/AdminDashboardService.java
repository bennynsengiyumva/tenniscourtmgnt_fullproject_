package com.example.tennis.service;

import com.example.tennis.dto.RecentBookingDto;
import com.example.tennis.model.Booking; // Assuming you have a Booking model
import com.example.tennis.repository.BookingRepository; // Assuming you have a BookingRepository
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    @Autowired
    private BookingRepository bookingRepository;

    public List<RecentBookingDto> getRecentBookings() {
        // Fetch the 5 most recent bookings, sorted by creation time descending
        List<Booking> bookings = bookingRepository.findAll(PageRequest.of(0, 5, Sort.by("createdAt").descending())).getContent();

        return bookings.stream().map(booking -> new RecentBookingDto(
                booking.getId(),
                booking.getPlayer().getFirstName() + " " + booking.getPlayer().getLastName(), // Assuming Booking has a Player object
                booking.getCourt().getName(), // Assuming Booking has a Court object
                booking.getStartTime(),
                booking.getEndTime(),
                booking.getStatus().name(), // Assuming status is an Enum
                booking.getAmount()
        )).collect(Collectors.toList());
    }

    // You would also implement getAdminStats() here if needed
    // public AdminStatsDto getAdminStats() { ... }
}
