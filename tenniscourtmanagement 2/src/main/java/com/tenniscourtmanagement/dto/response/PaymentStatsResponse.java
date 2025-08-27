package com.tenniscourtmanagement.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PaymentStatsResponse {
    private double totalRevenue;
    private double todayRevenue;
    private double monthlyRevenue;
    private int pendingPayments;
    private int completedPayments;
    private int refundedPayments;
}