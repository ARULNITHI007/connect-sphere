package com.socialmedia.dto;
import jakarta.validation.constraints.*;
public record PostRequest(@NotBlank @Size(max=3000) String content,String imageUrl) {}
