package com.thaimei.myapp.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.thaimei.myapp.dto.AddressResult;
import com.thaimei.myapp.service.GeocodingService;

@RestController
@RequestMapping("/geocoding")
public class GeocodingController {
    private final GeocodingService geocodingService;

    public GeocodingController(GeocodingService gecodingService) {
        this.geocodingService = gecodingService;
    }

    @GetMapping("/reverse")
    public ResponseEntity<AddressResult> reverse(@RequestParam double lat, @RequestParam double lon) {
        AddressResult result = geocodingService.reverseGeocode(lat, lon);
        return ResponseEntity.ok(result);
    }
    
}
