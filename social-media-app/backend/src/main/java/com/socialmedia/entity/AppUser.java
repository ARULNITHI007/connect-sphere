package com.socialmedia.entity;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.*;
@Entity @Table(name="users")
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false,unique=true,length=40) public String username;
 @Column(nullable=false,unique=true,length=120) public String email;
 @Column(nullable=false) public String password;
 @Column(length=500) public String bio;
 public String avatarUrl;
 public Instant createdAt=Instant.now();
 @ManyToMany(fetch=FetchType.LAZY) @JoinTable(name="user_follows",joinColumns=@JoinColumn(name="follower_id"),inverseJoinColumns=@JoinColumn(name="following_id")) public Set<AppUser> following=new HashSet<>();
 public AppUser() {}
}
