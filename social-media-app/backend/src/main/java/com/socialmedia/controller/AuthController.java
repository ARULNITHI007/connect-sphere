package com.socialmedia.controller;
import com.socialmedia.config.JwtService; import com.socialmedia.dto.*; import com.socialmedia.service.UserService; import jakarta.validation.Valid; import org.springframework.http.*; import org.springframework.security.authentication.*; import org.springframework.security.core.userdetails.UserDetails; import org.springframework.security.core.userdetails.User; import org.springframework.web.bind.annotation.*; import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
 private final UserService users;
 private final JwtService jwt;
 private final AuthenticationManager manager;

 public AuthController(UserService u, JwtService j, AuthenticationManager m) {
  users = u;
  jwt = j;
  manager = m;
 }

 @PostMapping("/register")
 public Map<String, Object> register(@Valid @RequestBody AuthRequest r) {
  var u = users.register(r.username(), r.email(), r.password());
  return Map.of("token", jwt.generate(u.username), "user", users.view(u));
 }

 @PostMapping("/login")
 public Map<String, Object> login(@Valid @RequestBody LoginRequest r) {
  manager.authenticate(new UsernamePasswordAuthenticationToken(r.username(), r.password()));
  var u = users.byUsername(r.username());
  return Map.of("token", jwt.generate(u.username), "user", users.view(u));
 }
}
