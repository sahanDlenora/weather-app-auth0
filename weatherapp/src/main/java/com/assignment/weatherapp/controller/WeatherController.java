package com.assignment.weatherapp.controller;

import com.assignment.weatherapp.model.WeatherInfo;
import com.assignment.weatherapp.service.WeatherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/weather")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping
    public ResponseEntity<?> getAllWeatherData() {
        try {
            List<WeatherInfo> weatherData = weatherService.getWeatherForAllCities();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("count", weatherData.size());
            response.put("data", weatherData);
            response.put("message", "Weather data retrieved successfully");
            response.put("timestamp", LocalDateTime.now().toString());
            response.put("cacheInfo", weatherService.getCacheInfo());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            error.put("timestamp", LocalDateTime.now().toString());
            return ResponseEntity.status(500).body(error);
        }
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> out = new HashMap<>();
        out.put("status", "UP");
        out.put("message", "Weather API running");
        out.put("timestamp", LocalDateTime.now().toString());
        out.put("cache", weatherService.getCacheInfo());
        return ResponseEntity.ok(out);
    }

    @GetMapping("/cache-info")
    public ResponseEntity<Map<String, String>> cacheInfo() {
        Map<String, String> out = new HashMap<>();
        out.put("cacheStatus", weatherService.getCacheInfo());
        out.put("cacheDuration", "5 minutes");
        out.put("timestamp", LocalDateTime.now().toString());
        return ResponseEntity.ok(out);
    }
}
