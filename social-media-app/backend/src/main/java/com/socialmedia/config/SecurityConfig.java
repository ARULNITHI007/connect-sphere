
package com.socialmedia.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

 @Bean
 AuthenticationManager authenticationManager(
         AuthenticationConfiguration c) throws Exception {
  return c.getAuthenticationManager();
 }

 @Bean
 PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder();
 }

 @Bean
 SecurityFilterChain filterChain(
         HttpSecurity http,
         JwtAuthFilter filter) throws Exception {

  return http
          .csrf(c -> c.disable())
          .cors(Customizer.withDefaults())
          .sessionManagement(s ->
                  s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
          .authorizeHttpRequests(a -> a
                  .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                  .requestMatchers("/api/auth/**", "/error").permitAll()
                  .anyRequest().authenticated())
          .addFilterBefore(
                  filter,
                  UsernamePasswordAuthenticationFilter.class)
          .build();
 }

 @Bean
 CorsConfigurationSource corsConfigurationSource() {

  CorsConfiguration c = new CorsConfiguration();

  c.setAllowedOrigins(List.of(
          "http://localhost:5173",
          "http://127.0.0.1:5173",
          "https://connect-sphere-sigma.vercel.app"
  ));

  c.setAllowedMethods(List.of(
          "GET",
          "POST",
          "PUT",
          "DELETE",
          "PATCH",
          "OPTIONS"
  ));

  c.setAllowedHeaders(List.of("*"));
  c.setAllowCredentials(true);

  UrlBasedCorsConfigurationSource source =
          new UrlBasedCorsConfigurationSource();

  source.registerCorsConfiguration("/**", c);

  return source;
 }
}
