package com.urlshortener.controller;

import com.urlshortener.dto.UrlDto;
import com.urlshortener.service.UrlService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class UrlController {

    @Autowired
    private UrlService urlService;

    // Shorten a URL
    @PostMapping("/api/urls/shorten")
    public ResponseEntity<?> shortenUrl(
            @Valid @RequestBody UrlDto.ShortenRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            UrlDto.UrlResponse response = urlService.shortenUrl(request, userDetails.getUsername());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Get all URLs for logged in user
    @GetMapping("/api/urls")
    public ResponseEntity<List<UrlDto.UrlResponse>> getUserUrls(
            @AuthenticationPrincipal UserDetails userDetails) {
        List<UrlDto.UrlResponse> urls = urlService.getUserUrls(userDetails.getUsername());
        return ResponseEntity.ok(urls);
    }

    // Delete a URL
    @DeleteMapping("/api/urls/{id}")
    public ResponseEntity<?> deleteUrl(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            urlService.deleteUrl(id, userDetails.getUsername());
            return ResponseEntity.ok("URL deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Redirect short URL → original URL (public endpoint)
    @GetMapping("/{shortCode}")
    public ResponseEntity<?> redirect(@PathVariable String shortCode) {
        try {
            String originalUrl = urlService.getOriginalUrl(shortCode);
            return ResponseEntity.status(302)
                    .header("Location", originalUrl)
                    .build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
