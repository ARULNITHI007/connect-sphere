package com.socialmedia.config;
import com.socialmedia.repository.UserRepository; import jakarta.servlet.*; import jakarta.servlet.http.*; import org.springframework.security.authentication.UsernamePasswordAuthenticationToken; import org.springframework.security.core.context.SecurityContextHolder; import org.springframework.security.core.userdetails.User; import org.springframework.security.web.authentication.WebAuthenticationDetailsSource; import org.springframework.stereotype.Component; import org.springframework.web.filter.OncePerRequestFilter; import java.io.IOException; import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {
 private final JwtService jwt;
 private final UserRepository users;

 public JwtAuthFilter(JwtService jwt, UserRepository users) {
  this.jwt = jwt;
  this.users = users;
 }

 @Override
 protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
  String h = req.getHeader("Authorization");
  if (h != null && h.startsWith("Bearer ")) {
   String token = h.substring(7);
   if (jwt.valid(token)) {
    String name = jwt.username(token);
    if (SecurityContextHolder.getContext().getAuthentication() == null && users.findByUsername(name).isPresent()) {
     var principal = User.withUsername(name).password("").authorities("USER").build();
     var auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
     auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
     SecurityContextHolder.getContext().setAuthentication(auth);
    }
   }
  }
  chain.doFilter(req, res);
 }
}
