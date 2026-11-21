package com.thaimei.myapp.security;
import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {
    private final JwtAuthenticationFilter jwtAuthFilter;
    private final JwtAuthenticationEntryPoint jwtAuthEntryPoint;
    private final String corsAllowedOrigins;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthFilter,
            JwtAuthenticationEntryPoint jwtAuthEntryPoint,
            //property injection, with a fallback value if the value if not found in the source 
            //this is purely for local development.
            @Value("${app.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173}") String corsAllowedOrigins) {
        this.jwtAuthFilter = jwtAuthFilter;
        this.jwtAuthEntryPoint = jwtAuthEntryPoint; 
        this.corsAllowedOrigins = corsAllowedOrigins;
    }
        
    @Bean
    public SecurityFilterChain SecurityConfigSecurityFilterChain(HttpSecurity http) throws Exception {
        http
        .cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf->csrf.disable())
        //here the configurer object (sessionManagementConfigurer) is passed in to the lambda 
        //lambda implements the functional interface (customizer) which has the customize() method which takes the configurer object and configures it with STATELESS
        //this happens the same for the all the other configurers in the code below
        .sessionManagement(sm->sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .exceptionHandling(ex->ex.authenticationEntryPoint(jwtAuthEntryPoint))
        .authorizeHttpRequests(auth->auth.requestMatchers("/customers/signup","/customers/login").permitAll()
        .requestMatchers("/customers/productList","/customers/productDetails/**").permitAll()
        .requestMatchers("/admin/api/adminlogin").permitAll()
        .requestMatchers("/payment/webhook").permitAll()
        .requestMatchers("/sellers/sellerLogin","/sellers/registration").permitAll()
        .requestMatchers("/deliveryPartner/registration","/deliveryPartner/login").permitAll()
        .requestMatchers("/admin/**").hasRole("ADMIN")
        .requestMatchers("/sellers/**").hasRole("SELLER")
        .requestMatchers("/deliveryPartner/**").hasRole("DELIVERY_PARTNER")
        .anyRequest().authenticated());
        http.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class); 
    return http.build();
    }
    //Program to interface, not the implementation method is used here, where the interface is use as the return type.
    //it gives more flexibility
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(parseCsv(corsAllowedOrigins));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(false);

        //concrete implementation of corsConfigurationSource 
        //maps Url pattern to those rules(mapped everything to one rule set via /**)
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        //registerCorsConfiguration, this method takes two parameters one is the endpoint and the other is the cors rules being applied to it.
        //different endpoint can have a separate cors rules.
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private List<String> parseCsv(String value) {
        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(item -> !item.isEmpty())
                .toList();
    }

    @Bean
    // AuthenticationConfiguration configures everything that is needed by the authenticationManager
    public AuthenticationManager authenticationManager (AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
}
