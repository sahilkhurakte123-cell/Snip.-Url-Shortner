package com.urlshortener.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDateTime;

public class UrlDto {

    @Data
    public static class ShortenRequest {
        @NotBlank(message = "URL is required")
        private String longUrl;
        private LocalDateTime expiresAt; // optional
    }

    @Data
    public static class UrlResponse {
        private Long id;
        private String longUrl;
        private String shortCode;
        private String shortUrl;
        private Long clickCount;
        private LocalDateTime expiresAt;
        private LocalDateTime createdAt;
        private boolean expired;

        public UrlResponse(Long id, String longUrl, String shortCode, String shortUrl,
                           Long clickCount, LocalDateTime expiresAt, LocalDateTime createdAt, boolean expired) {
            this.id = id;
            this.longUrl = longUrl;
            this.shortCode = shortCode;
            this.shortUrl = shortUrl;
            this.clickCount = clickCount;
            this.expiresAt = expiresAt;
            this.createdAt = createdAt;
            this.expired = expired;
        }
    }
}
