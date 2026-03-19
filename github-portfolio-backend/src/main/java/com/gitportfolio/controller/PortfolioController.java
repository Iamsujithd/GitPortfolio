package com.gitportfolio.controller;

import com.gitportfolio.dto.ChatRequest;
import com.gitportfolio.dto.ChatResponse;
import com.gitportfolio.dto.SummarizeRequest;
import com.gitportfolio.dto.SummarizeResponse;
import com.gitportfolio.model.GitHubProfile;
import com.gitportfolio.model.Repository;
import com.gitportfolio.service.AiService;
import com.gitportfolio.service.ChatService;
import com.gitportfolio.service.GitHubService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PortfolioController {

    private final GitHubService gitHubService;
    private final AiService aiService;
    private final ChatService chatService;

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "ok", "service", "github-portfolio-backend"));
    }

    /**
     * Fetch full GitHub profile with repositories
     * @param url e.g. https://github.com/torvalds or just "torvalds"
     */
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(@RequestParam String url) {
        try {
            log.info("Fetching profile for URL: {}", url);
            GitHubProfile profile = gitHubService.fetchProfile(url);
            return ResponseEntity.ok(profile);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error fetching profile: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to fetch GitHub profile: " + e.getMessage()));
        }
    }

    /**
     * Get AI summary for a specific repository
     */
    @PostMapping("/repo/summarize")
    public ResponseEntity<?> summarizeRepo(@RequestBody SummarizeRequest request) {
        try {
            log.info("Summarizing repo: {}", request.getRepoUrl());

            // Parse owner/repo from URL (e.g., https://github.com/owner/repo)
            String repoUrl = request.getRepoUrl()
                    .replaceAll("https?://github\\.com/", "")
                    .replaceAll("/$", "");
            String[] parts = repoUrl.split("/");

            if (parts.length < 2) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Invalid repo URL. Expected format: https://github.com/owner/repo"));
            }

            String owner = parts[0];
            String repoName = parts[1];

            // Build a minimal repo object from the URL for context
            Repository repo = Repository.builder()
                    .name(repoName)
                    .fullName(owner + "/" + repoName)
                    .url(request.getRepoUrl())
                    .build();

            // Try to enrich repo data from profile fetch
            try {
                GitHubProfile ownerProfile = gitHubService.fetchProfile(owner);
                ownerProfile.getRepositories().stream()
                        .filter(r -> r.getName().equalsIgnoreCase(repoName))
                        .findFirst()
                        .ifPresent(found -> {
                            repo.setDescription(found.getDescription());
                            repo.setPrimaryLanguage(found.getPrimaryLanguage());
                            repo.setLanguages(found.getLanguages());
                            repo.setTopics(found.getTopics());
                            repo.setStargazerCount(found.getStargazerCount());
                            repo.setForkCount(found.getForkCount());
                            repo.setPushedAt(found.getPushedAt());
                        });
            } catch (Exception e) {
                log.warn("Could not enrich repo data, proceeding with minimal context: {}", e.getMessage());
            }

            String readme = gitHubService.fetchReadme(owner, repoName);
            SummarizeResponse summary = aiService.summarizeRepo(repo, readme);

            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            log.error("Error summarizing repo: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to summarize repository: " + e.getMessage()));
        }
    }

    /**
     * Chat endpoint — query a GitHub profile conversationally
     */
    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody ChatRequest request) {
        try {
            if (request.getProfileUrl() == null || request.getProfileUrl().isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "profileUrl is required"));
            }
            if (request.getMessage() == null || request.getMessage().isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "message is required"));
            }

            log.info("Chat request for profile: {} | Question: {}", request.getProfileUrl(), request.getMessage());
            ChatResponse response = chatService.processChat(request);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error processing chat: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to process chat message: " + e.getMessage()));
        }
    }
}
