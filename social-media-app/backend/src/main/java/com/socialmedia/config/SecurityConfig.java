package com.socialmedia.config;
import org.springframework.context.annotation.*; import org.springframework.security.config.annotation.web.builders.HttpSecurity; import org.springframework.security.config.http.SessionCreationPolicy; import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.security.web.SecurityFilterChain; import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter; import org.springframework.web.cors.*; import java.util.List;
@Configuration public class SecurityConfig {
 @Bean
 org.springframework.security.authentication.AuthenticationManager authenticationManager(org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration c) throws Exception {
  return c.getAuthenticationManager();
 }

 @Bean
 PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder();
 }

 @Bean
 SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter filter) throws Exception {
  return http.csrf(c -> c.disable()).cors(c -> {
  }).sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).authorizeHttpRequests(a -> a.requestMatchers("/api/auth/**", "/error").permitAll().anyRequest().authenticated()).addFilterBefore(filter, UsernamePasswordAuthenticationFilter.class).build();
 }

 @Bean
 CorsConfigurationSource corsConfigurationSource() {
  CorsConfiguration c = new CorsConfiguration();

  c.setAllowedOriginPatterns(List.of(
          "http://localhost:*",
          "http://127.0.0.1:*",
          "https://connect-sphere-sigma.vercel.app"
  ));

  c.setAllowedMethods(List.of(
          "GET", "POST", "PUT", "DELETE", "OPTIONS"
  ));

  c.setAllowedHeaders(List.of("*"));
  c.setAllowCredentials(true);

  UrlBasedCorsConfigurationSource source =
          new UrlBasedCorsConfigurationSource();

  source.registerCorsConfiguration("/**", c);

  return source;
 }
}