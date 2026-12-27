package com.thaimei.myapp.controller;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import com.thaimei.myapp.dto.OrderPlaceDto;
import com.thaimei.myapp.dto.OrderResponseDto;

import com.thaimei.myapp.dto.ReturnOrderDto;
import com.thaimei.myapp.error.AppException;
import com.thaimei.myapp.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.thaimei.myapp.security.CustomUserDetails;
import com.thaimei.myapp.repository.UserRepository;
import com.thaimei.myapp.model.User;
import java.util.Map;
import com.thaimei.myapp.dto.CancelOrderDto;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.PageRequest;


@RestController
@RequestMapping("/customers")
public class OrderController {
    private final OrderService orderService;
    
    public OrderController(OrderService orderService, UserRepository userRepository) {
        this.orderService = orderService;
    }

    @PostMapping("/buyNowCheckout")
    public ResponseEntity<?> buynow (@Valid @RequestBody OrderPlaceDto orderDto, @AuthenticationPrincipal CustomUserDetails principal) {
        if (orderDto.getOrderItems().size() != 1) {
            throw new AppException("buynow excepts only one item", 400);
        }
        User  user=principal.getUser();
        String clientSecret = orderService.checkout(orderDto, user);
        return ResponseEntity.ok(Map.of("clientSecret", clientSecret));
    }

    @PostMapping("/CartCheckout")
    public ResponseEntity<?> checkoutFromCart (@Valid @RequestBody OrderPlaceDto orderDto, @AuthenticationPrincipal CustomUserDetails principal) {
        User  user=principal.getUser();
        String clientSecret = orderService.checkout(orderDto, user);
        return ResponseEntity.ok(Map.of("clientSecret", clientSecret));
    }

    
    @GetMapping("/GetOrder")
    public ResponseEntity<Slice<OrderResponseDto>> getOrders(@AuthenticationPrincipal CustomUserDetails principal, @RequestParam(defaultValue ="0")int page, @RequestParam(defaultValue = "20")int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("creationTime").descending().and(Sort.by("id").descending()));
        User user=principal.getUser();
        Slice<OrderResponseDto>orders=orderService.getOrdersByUserId(user, pageable);
        return ResponseEntity.ok(orders);
    }

    @PatchMapping("/returnProducts")
    public ResponseEntity<?> returnProducts(@Valid ReturnOrderDto dto, @AuthenticationPrincipal CustomUserDetails userDetails) {
        orderService.markItemsReturned(dto.getItemIds(), userDetails.getId());
        return ResponseEntity.ok(Map.of("message","choose a refund or replacement Item"));
    }

    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelOrder(@Valid @RequestBody CancelOrderDto cancel,@PathVariable Long orderId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        orderService.canCelOrders(cancel, orderId, userDetails.getId());
        return ResponseEntity.ok(Map.of("message", "Order Cancelled"));
    }
}
