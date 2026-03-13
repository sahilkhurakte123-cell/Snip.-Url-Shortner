package com.urlshortener;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class UrlShortenerApplication {
    public static void main(String[] args) {
        SpringApplication.run(UrlShortenerApplication.class, args);
    }
}


//API Endpoints:
//
//POST /api/auth/register — register
//POST /api/auth/login — login
//POST /api/urls/shorten — shorten a URL (auth required)
//GET /api/urls — get all your URLs (auth required)
//DELETE /api/urls/{id} — delete a URL (auth required)
//GET /{shortCode} — redirect to original URL (public)