package com.socialmedia.entity;
import jakarta.persistence.*; import java.time.Instant;
@Entity @Table(name="comments")
public class Comment {
 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 public Long id;
 @ManyToOne(optional = false)
 public Post post;
 @ManyToOne(optional = false)
 public AppUser author;
 @Column(nullable = false, length = 1000)
 public String content;
 public Instant createdAt = Instant.now();

 public Comment() {
 }
}
