package com.socialmedia.repository;
import com.socialmedia.entity.AppUser; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface UserRepository extends JpaRepository<AppUser,Long> { Optional<AppUser> findByUsername(String username); Optional<AppUser> findByEmail(String email); boolean existsByUsername(String username); boolean existsByEmail(String email); List<AppUser> findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(String username,String email); }
