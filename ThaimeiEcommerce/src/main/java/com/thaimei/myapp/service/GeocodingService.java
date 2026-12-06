package com.thaimei.myapp.service;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

@Service 
public class GeocodingService {
    @Value ("{google.maps.api-key}")
    private String apiKey;
    
}
