package com.tenniscourtmanagement.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    
    private Long totalUsers;
    private Long totalCoaches;
    private Long totalCustomers;
    private Long totalStaff;
    private Long totalBookings;
    private Double totalRevenue;
    private Long activeBookingsToday;
    private Long pendingBookings;
    private Double revenueThisMonth;
    private Long newUsersThisMonth;
    
    // Court utilization stats
    private Double averageCourUtilization;
    private String mostPopularTimeSlot;
    private String mostBookedCourt;
    
    // Recent activity counts
    private Long bookingsLast7Days;
    private Long cancelledBookingsLast7Days;
    private Double revenueLast7Days;
     public long totalCourts;
    public long activeCourts;
    public long courtsNeedingMaintenance;
    public long pendingPayments;
    public long completedPayments;
}