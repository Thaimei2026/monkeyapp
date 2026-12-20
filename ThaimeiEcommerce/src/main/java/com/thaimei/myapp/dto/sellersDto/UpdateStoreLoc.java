package com.thaimei.myapp.dto.sellersDto;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor; 
@Data
@AllArgsConstructor
@NoArgsConstructor

public class UpdateStoreLoc {  
    
    @NotBlank(message="address cannot be blank")
    private String addressLine;

    private String landmark;

    @NotBlank(message="city cannot be blank")
    private String city;

    @NotBlank(message="state cannot be blank")
    private String state;

    @NotBlank(message="pincode cannot be blank")
    @Pattern(regexp="\\d{6}", message="pincode must be 6 digits")
    private String pincode;
    
    @DecimalMin(value ="-90", message ="latitude must be >= -90")
    @DecimalMax(value ="90", message ="latitude must be <= 90")
    private Double latitude;

    
    @DecimalMin(value ="-180", message ="longitude must be >= -180")
    @DecimalMax(value ="180", message ="longitude must be <= 180")
    private Double longitude;
    
}
