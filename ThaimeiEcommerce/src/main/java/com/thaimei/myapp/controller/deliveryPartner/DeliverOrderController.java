package com.thaimei.myapp.controller.deliveryPartner;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.thaimei.myapp.dto.deliveryPartnerDto.OrderDeliveryDto;
import com.thaimei.myapp.enums.OrderStatusEnum;
import com.thaimei.myapp.security.CustomUserDetails;
import com.thaimei.myapp.service.DeliveryService;

@RestController 
@RequestMapping("/deliveryPartner")
public class DeliverOrderController {
    private final DeliveryService deliveryService;
    public DeliverOrderController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderDeliveryDto>> getOrdersForDeliveryPartner() {
        return ResponseEntity.ok(deliveryService.getAvailable());
    }


    @PostMapping("/{orderId}/accept")
    public ResponseEntity<String> accept(@PathVariable Long orderId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        deliveryService.accept(orderId, userDetails.getUser());
        return ResponseEntity.ok("Order accepted");
    }

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<String> updateStatus(@PathVariable Long orderId, @RequestParam OrderStatusEnum status,
        @AuthenticationPrincipal CustomUserDetails userDetails) {
            deliveryService.updateStatus(orderId, status, userDetails.getUser());
            return ResponseEntity.ok("status updated");
    }
    
}
