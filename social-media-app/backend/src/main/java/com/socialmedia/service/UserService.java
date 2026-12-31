package com.socialmedia.service;
import com.socialmedia.entity.AppUser; import com.socialmedia.repository.UserRepository; import org.springframework.security.core.context.SecurityContextHolder; import org.springframework.stereotype.Service; import org.springframework.security.crypto.password.PasswordEncoder; import java.util.*;

@Service
public class UserService {
 private final UserRepository repo;
 private final PasswordEncoder encoder;

 public UserService(UserRepository r, PasswordEncoder e) {
  repo = r;
  encoder = e;
 }

 public AppUser current() {
  String n = SecurityContextHolder.getContext().getAuthentication().getName();
  return repo.findByUsername(n).orElseThrow();
 }

 public AppUser byUsername(String username) {
  return repo.findByUsername(username).orElseThrow();
 }

 public AppUser byId(Long id) {
  return repo.findById(id).orElseThrow(() -> new NoSuchElementException("User not found"));
 }

 public AppUser register(String username, String email, String password) {
  if (repo.existsByUsername(username) || repo.existsByEmail(email))
   throw new IllegalArgumentException("Username or email already exists");
  AppUser u = new AppUser();
  u.username = username;
  u.email = email;
  u.password = encoder.encode(password);
  return repo.save(u);
 }

 public Map<String, Object> view(AppUser u) {
  return Map.of("id", u.id, "username", u.username, "email", u.email, "bio", u.bio == null ? "" : u.bio, "avatarUrl", u.avatarUrl == null ? "" : u.avatarUrl, "followers", repo.findAll().stream().filter(x -> x.following.contains(u)).count(), "following", u.following.size());
 }

 public List<Map<String, Object>> search(String q) {
  return repo.findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(q, q).stream().map(this::view).toList();
 }
}
