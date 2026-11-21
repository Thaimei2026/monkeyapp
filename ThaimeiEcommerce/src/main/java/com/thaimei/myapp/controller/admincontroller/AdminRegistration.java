package com.thaimei.myapp.controller.admincontroller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import com.thaimei.myapp.service.RegistrationService;
import com.thaimei.myapp.dto.JwtResponse;
import com.thaimei.myapp.security.JwtUtil;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.AuthenticationManager;
import jakarta.validation.Valid; 
import com.thaimei.myapp.security.CustomUserDetails;
import com.thaimei.myapp.dto.UserRegistrationDto;




@RestController
@RequestMapping("/admin/api")
public class AdminRegistration {
    private final RegistrationService registrationService;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    @Value("${jwt.expiration}")
    private long jwtExpiration;
    public AdminRegistration(RegistrationService registrationService, JwtUtil jwtUtil, AuthenticationManager authenticationManager) {
        this.registrationService= registrationService;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> registerAdmin(@Valid @RequestBody UserRegistrationDto adDto) {
            registrationService.registerAdmin(adDto);
    
            Authentication authentication=authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(adDto.getUsername(),adDto.getPassword())
            );
            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            Long userId = userDetails.getId();
            String token=jwtUtil.generateToken(String.valueOf(userId),  jwtExpiration);
            return ResponseEntity.ok(new JwtResponse(token, adDto.getUsername()));
    }
    
}
