package com.thaimei.myapp.controller.deliveryPartner;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;

import com.thaimei.myapp.dto.JwtResponse;
import com.thaimei.myapp.dto.UserRegistrationDto;
import com.thaimei.myapp.security.CustomUserDetails;
import com.thaimei.myapp.security.JwtUtil;
import com.thaimei.myapp.service.RegistrationService;
import jakarta.validation.Valid;

@RestController 
@RequestMapping("/deliveryPartner")
public class DeliveryPartnerRegistration {
    private final RegistrationService registrationService;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    @Value("${jwt.expiration}")
    private long jwtExpiration;

    DeliveryPartnerRegistration(RegistrationService registrationService, JwtUtil jwtUtil, AuthenticationManager authenticationManager) {
        this.registrationService = registrationService;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/registration")
    public ResponseEntity<?> registration(@Valid @RequestBody UserRegistrationDto dto ) {
            registrationService.registerDeliveryPartner(dto);
    
             Authentication authentication =  authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.getUsername(), dto.getPassword())
             );
             //getPrincipal() gets the userDeatails user's identity 
             CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
             long userId = userDetails.getId();
             //convert userId to string since subject in jwt is typed as String
            String token=jwtUtil.generateToken(String.valueOf(userId), jwtExpiration);
        return ResponseEntity.ok(new JwtResponse(token, dto.getUsername()));
    }
    
}
