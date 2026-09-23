package com.bistrobyte.user.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter =
                jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http)
            throws Exception {

        http
            .csrf(csrf -> csrf.disable())

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // Public home page
                .requestMatchers("/").permitAll()

                // Public authentication APIs
                .requestMatchers("/api/auth/**").permitAll()

                // Admin APIs
                .requestMatchers("/api/admin/**")
                    .hasRole("ADMIN")

                // Kitchen APIs
                .requestMatchers("/api/kitchen/**")
                    .hasAnyRole("KITCHEN", "STAFF")

                // Delivery APIs
                .requestMatchers("/api/delivery/**")
                    .hasAnyRole("DELIVERY", "STAFF")

                // Role update - ADMIN only
                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/users/*/role"
                ).hasRole("ADMIN")

                // Other user APIs
                .requestMatchers("/api/users/**")
                    .authenticated()

                // Everything else
                .anyRequest()
                    .authenticated()
            )

            .formLogin(form -> form.disable())

            .httpBasic(basic -> basic.disable())

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }
}