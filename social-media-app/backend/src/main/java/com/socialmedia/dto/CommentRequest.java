package com.socialmedia.dto;
import jakarta.validation.constraints.*;
public record CommentRequest(@NotBlank @Size(max=1000) String content) {}
