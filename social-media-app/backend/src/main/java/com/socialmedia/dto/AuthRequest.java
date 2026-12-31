package com.socialmedia.dto;
import jakarta.validation.constraints.*;
public record AuthRequest(
        @NotBlank @Size(min=3,max=40) String username,
        @Email @NotBlank String email,
        @NotBlank @Size(min=8) String password) {}
