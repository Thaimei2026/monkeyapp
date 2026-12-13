package com.thaimei.myapp.dto;

public record AddressResult(
    String formattedAdress, String city, String state, String pincode
) {}
