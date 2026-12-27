package com.thaimei.myapp.dto.deliveryPartnerDto;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data 
@NoArgsConstructor 
@AllArgsConstructor 
// this will be used by the delivery partner to check for available orders to be delivered.
public class OrderDeliveryDto {
    private Long id;
    private String status;
    private String storeName;
    // private String pickupArea;
    private int itemCount;
    private String city;
    private String pincode;
    LocalDateTime createdAt;
    private BigDecimal deliveryFee;    
}
