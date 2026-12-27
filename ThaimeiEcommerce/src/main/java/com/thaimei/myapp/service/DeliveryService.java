package com.thaimei.myapp.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.thaimei.myapp.dto.deliveryPartnerDto.MyDeliveryDto;
import com.thaimei.myapp.dto.deliveryPartnerDto.OrderDeliveryDto;
import com.thaimei.myapp.enums.OrderStatusEnum;
import com.thaimei.myapp.error.AppException;
import com.thaimei.myapp.error.ResourceNotFoundException;
import com.thaimei.myapp.model.Orders;
import com.thaimei.myapp.model.User;
import com.thaimei.myapp.repository.OrderRepo;

import jakarta.transaction.Transactional;
import com.thaimei.myapp.model.StoreModel;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;


@Service
public class DeliveryService {
    private static final BigDecimal FLAT_FEE = new BigDecimal("30"); // hardcode the fee for now since I don't have the fee system yet.
    // moves the delivery partner can make (update statuses)
    private static final Map<OrderStatusEnum, OrderStatusEnum> NEXT = Map.of(
        OrderStatusEnum.ASSIGNED, OrderStatusEnum.OUT_FOR_DELIVERY,
        OrderStatusEnum.OUT_FOR_DELIVERY, OrderStatusEnum.DELIVERED
    );

    private final OrderRepo orderRepo;
    public DeliveryService(OrderRepo orderRepo) {
        this.orderRepo = orderRepo;
    } 

    @Transactional 
    public Slice<OrderDeliveryDto> getAvailable(Pageable pageable) {
        // this pulls only the orders with  empty deliveryPartners and status == PACKED 
        return orderRepo.findByStatusAndDeliveryPartnerIsNull(OrderStatusEnum.PACKED, pageable)
        .map(o-> new OrderDeliveryDto(
            o.getId(),
            o.getStatus().name(),
            o.getStore().getStoreName(),
            o.getOrderItems().size(),
            o.getStore().getPincode(),
            o.getStore().getCity(),
            o.getCreationTime(),
            FLAT_FEE
        ));
    }

    // delivery partner accepts the pickup.
    @Transactional 
    public void accept(Long orderId, User partner) {
        Orders order = orderRepo.findById(orderId)
        .orElseThrow(() -> new ResourceNotFoundException("order not found"));
        if(order.getStatus()!= OrderStatusEnum.PACKED || order.getDeliveryPartner() != null) {
            throw new AppException("Order is no longer available", 409);
        }
        order.setDeliveryPartner(partner);
        order.setStatus(OrderStatusEnum.ASSIGNED);
    }

    @Transactional
    public void updateStatus(Long orderId, OrderStatusEnum next, User partner) {
        Orders order = orderRepo.findById(orderId)
        .orElseThrow(() -> new ResourceNotFoundException("order not found "));

        if(order.getDeliveryPartner()== null || !order.getDeliveryPartner().getId().equals(partner.getId())) {
            throw new AppException("Not your delivery", 403);
        }

        if(NEXT.get(order.getStatus()) != next) {
            throw new AppException("cannot change status from " + order.getStatus() + "to" + next, 400);
        }
        order.setStatus(next);
        if(next == OrderStatusEnum.DELIVERED) {
            order.setDeliveredAt(LocalDateTime.now());
        }
    }

    @Transactional
    public List<MyDeliveryDto> getMyDeliveries(Long partnerUserId) {
        return orderRepo.findByDeliveryPartnerId(partnerUserId).stream() 
        .map(o -> {
            StoreModel s = o.getStore();
            return new MyDeliveryDto(
                o.getId(),
                o.getStatus().name(),
                s.getStoreName(),
                o.getOrderItems().size(),
                s.getFormattedAddress(),
                s.getLandmark(),
                s.getLatitude(),
                s.getLongitude(),
                FLAT_FEE
            );
        })
        .toList();
    }
}
