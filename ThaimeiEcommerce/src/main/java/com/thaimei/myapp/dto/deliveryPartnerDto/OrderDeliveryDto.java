package com.thaimei.myapp.dto.deliveryPartnerDto;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data 
@NoArgsConstructor 
@AllArgsConstructor 
public class OrderDeliveryDto {
    private Long id;
    private String status;
    private String productNameAtPurchase;
}
