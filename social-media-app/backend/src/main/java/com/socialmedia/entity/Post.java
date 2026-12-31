package com.socialmedia.entity;
import jakarta.persistence.*; import java.time.Instant; import java.util.*;
@Entity @Table(name="posts")
public class Post {
 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 public Long id;
 @ManyToOne(optional = false)
 public AppUser author;
 @Column(nullable = false, length = 3000)
 public String content;
 public String imageUrl;
 public Instant createdAt = Instant.now();
 @ManyToMany
 @JoinTable(name = "post_likes", joinColumns = @JoinColumn(name = "post_id"), inverseJoinColumns = @JoinColumn(name = "user_id"))
 public Set<AppUser> likes = new HashSet<>();

 public Post() {
 }
}
