package com.thaimei.myapp.controller.deliveryPartner;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.thaimei.myapp.service.OrderService;

@RestController 
@RequestMapping("/deliveryPartner")
public class DeliverOrderController {
    private final OrderService orderService;
    public DeliverOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

   // @GetMapping("/orders")
    //public ResponseEntity<?> getOrdersForDeliveryPartner() {
        
    //}
    
}
