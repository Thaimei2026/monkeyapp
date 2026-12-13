package com.thaimei.myapp.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.thaimei.myapp.service.GeocodingService;

@RestController
@RequestMapping("/geocoding")
public class GeocodingController {
    private final GeocodingService geocodingService;

    public GeocodingController(GeocodingService gecodingService) {
        this.geocodingService = gecodingService;
    }

    // @GetMapping("/reverse")
    
}
