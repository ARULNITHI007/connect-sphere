package com.socialmedia.repository;
import com.socialmedia.entity.*; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface PostRepository extends JpaRepository<Post,Long> { List<Post> findAllByOrderByCreatedAtDesc(); List<Post> findByAuthorInOrderByCreatedAtDesc(Collection<AppUser> authors); }
