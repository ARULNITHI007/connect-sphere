package com.socialmedia.controller;
import com.socialmedia.dto.*;import com.socialmedia.entity.*;import com.socialmedia.repository.*;import com.socialmedia.service.UserService;import jakarta.validation.Valid;import org.springframework.web.bind.annotation.*;import java.util.*;

@RestController
@RequestMapping("/api/posts")
public class PostController {
 private final PostRepository posts;
 private final CommentRepository comments;
 private final UserService users;

 public PostController(PostRepository p, CommentRepository c, UserService u) {
  posts = p;
  comments = c;
  users = u;
 }

 private Map<String, Object> view(Post p) {
  return Map.of("id", p.id, "content", p.content, "imageUrl", p.imageUrl == null ? "" : p.imageUrl, "createdAt", p.createdAt, "author", users.view(p.author), "likeCount", p.likes.size(), "likedByMe", p.likes.stream().anyMatch(u -> u.id.equals(users.current().id)), "commentCount", comments.findByPostIdOrderByCreatedAtAsc(p.id).size());
 }

 @GetMapping("/feed")
 public List<Map<String, Object>> feed() {
  var me = users.current();
  Set<AppUser> visible = new HashSet<>(me.following);
  visible.add(me);
  return posts.findByAuthorInOrderByCreatedAtDesc(visible).stream().map(this::view).toList();
 }

 @PostMapping
 public Map<String, Object> create(@Valid @RequestBody PostRequest r) {
  Post p = new Post();
  p.author = users.current();
  p.content = r.content();
  p.imageUrl = r.imageUrl();
  return view(posts.save(p));
 }

 @PutMapping("/{id}")
 public Map<String, Object> update(@PathVariable Long id, @Valid @RequestBody PostRequest r) {
  Post p = posts.findById(id).orElseThrow();
  if (!p.author.id.equals(users.current().id))
   throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN);
  p.content = r.content();
  p.imageUrl = r.imageUrl();
  return view(posts.save(p));
 }

 @DeleteMapping("/{id}")
 public Map<String, Object> delete(@PathVariable Long id) {
  Post p = posts.findById(id).orElseThrow();
  if (!p.author.id.equals(users.current().id))
   throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN);
  posts.delete(p);
  return Map.of("deleted", true);
 }

 @PostMapping("/{id}/like")
 public Map<String, Object> like(@PathVariable Long id) {
  Post p = posts.findById(id).orElseThrow();
  p.likes.add(users.current());
  posts.save(p);
  return Map.of("liked", true, "likeCount", p.likes.size());
 }

 @DeleteMapping("/{id}/like")
 public Map<String, Object> unlike(@PathVariable Long id) {
  Post p = posts.findById(id).orElseThrow();
  p.likes.removeIf(u -> u.id.equals(users.current().id));
  posts.save(p);
  return Map.of("liked", false, "likeCount", p.likes.size());
 }

 @GetMapping("/{id}/comments")
 public List<Map<String, Object>> comments(@PathVariable Long id) {
  return comments.findByPostIdOrderByCreatedAtAsc(id).stream().map(c -> Map.<String, Object>of("id", c.id, "content", c.content, "createdAt", c.createdAt, "author", users.view(c.author))).toList();
 }

 @PostMapping("/{id}/comments")
 public Map<String, Object> addComment(@PathVariable Long id, @Valid @RequestBody CommentRequest r) {
  Comment c = new Comment();
  c.post = posts.findById(id).orElseThrow();
  c.author = users.current();
  c.content = r.content();
  c = comments.save(c);
  return Map.of("id", c.id, "content", c.content, "createdAt", c.createdAt, "author", users.view(c.author));
 }
}
