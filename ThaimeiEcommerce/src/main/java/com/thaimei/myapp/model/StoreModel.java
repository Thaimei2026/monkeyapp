package com.thaimei.myapp.model;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.thaimei.myapp.enums.BusinessType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.CascadeType;
import com.thaimei.myapp.enums.StoreStatus;
import java.util.List;
import com.thaimei.myapp.enums.OpenCloseStore;


@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class StoreModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long storeId;

    @Column(nullable = false, unique = true)
    private String storeName;

    @ManyToOne
    @JoinColumn(name ="user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    private BusinessType businessType;

    @OneToMany(mappedBy="storeModel", cascade = CascadeType.ALL)
    private List<ProductsModel> productsModel;

    @Enumerated(EnumType.STRING) 
    private StoreStatus storeStatus = StoreStatus.PENDING;

    // coordinates will be hardcoded for now later geocoding will be implemented
    private Double longitude;
    
    private Double latitude;

    @OneToMany(mappedBy = "store", cascade = CascadeType.ALL)
    private List<Orders> orders;

    @Enumerated(EnumType.STRING)
    private OpenCloseStore openCloseStore = OpenCloseStore.CLOSED;

    @Column(nullable = false)
    private String formattedAddress;

    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private String pincode;

    @Column (nullable = false)
    private String addressLine;

    private String landmark;
}
