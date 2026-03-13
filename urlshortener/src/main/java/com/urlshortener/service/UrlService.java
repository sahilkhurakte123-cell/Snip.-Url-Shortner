package com.urlshortener.service;

import com.urlshortener.dto.UrlDto;
import com.urlshortener.entity.Url;
import com.urlshortener.entity.User;
import com.urlshortener.repository.UrlRepository;
import com.urlshortener.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class UrlService {

    @Autowired
    private UrlRepository urlRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    @Value("${app.base-url}")
    private String baseUrl;

    private static final String CHARACTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final int SHORT_CODE_LENGTH = 6;

    // Generate unique 6 character short code
    private String generateShortCode() {
        Random random = new Random();
        String shortCode;
        do {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < SHORT_CODE_LENGTH; i++) {
                sb.append(CHARACTERS.charAt(random.nextInt(CHARACTERS.length())));
            }
            shortCode = sb.toString();
        } while (urlRepository.existsByShortCode(shortCode));
        return shortCode;
    }

    // Shorten a URL
    public UrlDto.UrlResponse shortenUrl(UrlDto.ShortenRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String shortCode = generateShortCode();

        Url url = new Url();
        url.setLongUrl(request.getLongUrl());
        url.setShortCode(shortCode);
        url.setClickCount(0L);
        url.setExpiresAt(request.getExpiresAt());
        url.setUser(user);

        Url savedUrl = urlRepository.save(url);

        // Cache in Redis for 24 hours
        redisTemplate.opsForValue().set(shortCode, request.getLongUrl(), 24, TimeUnit.HOURS);

        return mapToResponse(savedUrl);
    }

    // Redirect - get original URL from short code
    public String getOriginalUrl(String shortCode) {
        // 1. Check Redis cache first
        String cachedUrl = redisTemplate.opsForValue().get(shortCode);
        if (cachedUrl != null) {
            // Increment click count in DB asynchronously
            urlRepository.incrementClickCount(shortCode);
            return cachedUrl;
        }

        // 2. Cache miss - fetch from DB
        Url url = urlRepository.findByShortCode(shortCode)
                .orElseThrow(() -> new RuntimeException("Short URL not found"));

        // 3. Check expiry
        if (url.isExpired()) {
            throw new RuntimeException("This URL has expired");
        }

        // 4. Increment click count
        urlRepository.incrementClickCount(shortCode);

        // 5. Store back in Redis
        redisTemplate.opsForValue().set(shortCode, url.getLongUrl(), 24, TimeUnit.HOURS);

        return url.getLongUrl();
    }

    // Get all URLs for logged in user
    public List<UrlDto.UrlResponse> getUserUrls(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return urlRepository.findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Delete a URL
    public void deleteUrl(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Url url = urlRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("URL not found"));

        if (!url.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized");
        }

        // Remove from Redis cache
        redisTemplate.delete(url.getShortCode());

        urlRepository.delete(url);
    }

    // Map entity to response DTO
    private UrlDto.UrlResponse mapToResponse(Url url) {
        return new UrlDto.UrlResponse(
                url.getId(),
                url.getLongUrl(),
                url.getShortCode(),
                baseUrl + "/" + url.getShortCode(),
                url.getClickCount(),
                url.getExpiresAt(),
                url.getCreatedAt(),
                url.isExpired()
        );
    }
}
