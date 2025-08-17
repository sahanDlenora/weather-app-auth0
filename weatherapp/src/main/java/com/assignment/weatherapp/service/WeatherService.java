package com.assignment.weatherapp.service;

import com.assignment.weatherapp.model.CityListWrapper;
import com.assignment.weatherapp.model.CityRaw;
import com.assignment.weatherapp.model.WeatherInfo;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class WeatherService {

    @Value("${openweathermap.api.key}")
    private String apiKey;

    @Value("${openweathermap.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private List<Long> cityIds;

    // Manual cache
    private List<WeatherInfo> cachedWeatherData;
    private LocalDateTime cacheTimestamp;
    private static final long CACHE_DURATION_MINUTES = 5;

    public WeatherService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @PostConstruct
    public void loadCityIds() {
        try {
            ClassPathResource resource = new ClassPathResource("cities.json");
            CityListWrapper wrapper = objectMapper.readValue(resource.getInputStream(), CityListWrapper.class);

            this.cityIds = wrapper.getList().stream()
                    .map(CityRaw::getCityCode)
                    .map(Long::valueOf)  // converts String to Long
                    .collect(Collectors.toList());

            System.out.println("Loaded " + cityIds.size() + " city IDs: " + cityIds);
        } catch (IOException e) {
            System.err.println("Failed to load cities.json: " + e.getMessage());
            e.printStackTrace();
            // fallback to a few default IDs (optional)
            this.cityIds = List.of(524901L, 703448L, 2643743L);
        }
    }

    public List<WeatherInfo> getWeatherForAllCities() {
        if (isCacheValid()) {
            System.out.println("Returning cached weather data");
            return cachedWeatherData;
        }

        System.out.println("Fetching fresh weather data from OpenWeatherMap");
        List<WeatherInfo> fresh = fetchWeatherFromApi();
        this.cachedWeatherData = fresh;
        this.cacheTimestamp = LocalDateTime.now();
        return fresh;
    }

    private boolean isCacheValid() {
        if (cachedWeatherData == null || cacheTimestamp == null) {
            return false;
        }
        long minutes = ChronoUnit.MINUTES.between(cacheTimestamp, LocalDateTime.now());
        return minutes < CACHE_DURATION_MINUTES;
    }

    private List<WeatherInfo> fetchWeatherFromApi() {
        if (cityIds == null || cityIds.isEmpty()) {
            throw new RuntimeException("No city IDs available");
        }

        List<WeatherInfo> results = new ArrayList<>();

        for (Long cityId : cityIds) {
            String url = UriComponentsBuilder.fromHttpUrl("https://api.openweathermap.org/data/2.5/weather")
                    .queryParam("id", cityId)
                    .queryParam("units", "metric")
                    .queryParam("appid", apiKey)
                    .toUriString();

            try {
                String response = restTemplate.getForObject(url, String.class);

                if (response != null && !response.isBlank()) {
                    JsonNode node = objectMapper.readTree(response);
                    String cityName = node.has("name") ? node.get("name").asText() : "Unknown City";
                    String description = node.has("weather") && node.get("weather").isArray() && node.get("weather").size() > 0
                            ? node.get("weather").get(0).get("description").asText()
                            : "No description";
                    double temperature = node.has("main") && node.get("main").has("temp")
                            ? node.get("main").get("temp").asDouble()
                            : 0.0;

                    results.add(new WeatherInfo(cityName, description, temperature));
                }
            } catch (Exception e) {
                System.err.println("Error fetching data for city ID " + cityId + ": " + e.getMessage());
            }
        }

        return results;
    }


    private List<WeatherInfo> parseWeatherResponse(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode list = root.get("list");
            if (list == null || !list.isArray()) {
                throw new RuntimeException("Invalid API response: 'list' is missing");
            }

            List<WeatherInfo> out = new ArrayList<>();
            for (JsonNode node : list) {
                String name = node.has("name") ? node.get("name").asText() : "Unknown";
                String desc = "No description";
                if (node.has("weather") && node.get("weather").isArray() && node.get("weather").size() > 0) {
                    JsonNode w = node.get("weather").get(0);
                    if (w.has("description")) desc = w.get("description").asText();
                }
                double temp = 0.0;
                if (node.has("main") && node.get("main").has("temp")) {
                    temp = node.get("main").get("temp").asDouble();
                }
                out.add(new WeatherInfo(name, desc, temp));
            }
            return out;
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse weather response: " + e.getMessage(), e);
        }
    }

    // Utility for controller
    public String getCacheInfo() {
        if (cacheTimestamp == null) return "Cache is empty";
        long minutes = ChronoUnit.MINUTES.between(cacheTimestamp, LocalDateTime.now());
        return String.format("Cache age: %d minutes (valid: %s)", minutes, isCacheValid());
    }
}
