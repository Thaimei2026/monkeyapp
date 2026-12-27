package com.thaimei.myapp.dto.deliveryPartnerDto;

import java.math.BigDecimal;


public record MyDeliveryDto (
    Long Id,
    String status,
    String storeName,
    int itemCount,
    String formattedAddress,
    String landmark,
    Double latitude,
    Double longitude,
    BigDecimal fee
) {}
    
    

