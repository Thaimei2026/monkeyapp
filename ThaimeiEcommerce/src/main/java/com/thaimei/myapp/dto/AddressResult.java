package com.thaimei.myapp.dto;

public record AddressResult(
    String formattedAddress, String city, String state, String pincode
) {}
