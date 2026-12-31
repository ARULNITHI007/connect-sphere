package com.socialmedia.controller;
import com.socialmedia.service.UserService;import com.socialmedia.repository.UserRepository;import org.springframework.web.bind.annotation.*;import java.util.*;

@RestController
@RequestMapping("/api/users")
public class UserController {
 private final UserService service;
 private final UserRepository repo;

 public UserController(UserService s, UserRepository r) {
  service = s;
  repo = r;
 }

 @GetMapping("/me")
 public Map<String, Object> me() {
  return service.view(service.current());
 }

 @PutMapping("/me")
 public Map<String, Object> update(@RequestBody Map<String, String> body) {
  var u = service.current();
  u.bio = body.getOrDefault("bio", u.bio);
  u.avatarUrl = body.getOrDefault("avatarUrl", u.avatarUrl);
  repo.save(u);
  return service.view(u);
 }

 @GetMapping
 public List<Map<String, Object>> search(@RequestParam(defaultValue = "") String search) {
  return service.search(search);
 }

 @GetMapping("/suggestions")
 public List<Map<String, Object>> suggestions() {
  var me = service.current();
  return repo.findAll().stream().filter(u -> !u.id.equals(me.id) && !me.following.contains(u)).limit(8).map(service::view).toList();
 }

 @PostMapping("/{id}/follow")
 public Map<String, Object> follow(@PathVariable Long id) {
  var me = service.current();
  var target = service.byId(id);
  if (!me.id.equals(id)) me.following.add(target);
  repo.save(me);
  return Map.of("following", true);
 }

 @DeleteMapping("/{id}/follow")
 public Map<String, Object> unfollow(@PathVariable Long id) {
  var me = service.current();
  me.following.remove(service.byId(id));
  repo.save(me);
  return Map.of("following", false);
 }
 @GetMapping("/me/followers")
 public List<Map<String, Object>> followers() {
  var me = service.current();

  return repo.findAll().stream()
          .filter(u -> u.following.contains(me))
          .map(service::view)
          .toList();
 }

 @GetMapping("/me/following")
 public List<Map<String, Object>> following() {
  var me = service.current();

  return me.following.stream()
          .map(service::view)
          .toList();
 }
}
