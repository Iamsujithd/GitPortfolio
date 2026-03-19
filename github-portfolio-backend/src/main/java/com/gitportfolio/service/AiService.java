package com.gitportfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitportfolio.dto.SummarizeResponse;
import com.gitportfolio.model.Repository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

@Slf4j
@Service
public class AiService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${ai.provider}")
    private String aiProvider;

    @Value("${ai.api-key}")
    private String apiKey;

    @Value("${ai.openai.url}")
    private String openaiUrl;

    @Value("${ai.openai.model:gpt-4o}")
    private String openaiModel;

    @Value("${ai.groq.url}")
    private String groqUrl;

    @Value("${ai.groq.model:llama-3.3-70b-versatile}")
    private String groqModel;

    // Gemini fallback chain (used only if provider=gemini)
    private static final String[] GEMINI_MODELS = {
            "gemini-2.5-flash",
            "gemini-2.0-flash",
            "gemini-flash-latest",
            "gemini-2.0-flash-lite"
    };
    private static final String GEMINI_BASE =
            "https://generativelanguage.googleapis.com/v1beta/models/";

    public AiService(WebClient webClient, ObjectMapper objectMapper) {
        this.webClient = webClient;
        this.objectMapper = objectMapper;
    }

    // ─── Public API ───────────────────────────────────────────────────────────

    public SummarizeResponse summarizeRepo(Repository repo, String readme) {
        String prompt = buildRepoSummaryPrompt(repo, readme);
        String rawResponse = callAi(prompt);
        return parseRepoSummary(rawResponse, repo);
    }

    public String chat(String profileContext, String question, List<Map<String, String>> history) {
        String prompt = buildChatPrompt(profileContext, question, history);
        return callAi(prompt);
    }

    // ─── Core dispatch ────────────────────────────────────────────────────────

    private String callAi(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            return "**AI features disabled**: No AI API key configured. Please set the `AI_API_KEY` environment variable.";
        }
        try {
            switch (aiProvider.toLowerCase()) {
                case "groq":   return callOpenAICompatible(groqUrl, groqModel, prompt);
                case "openai": return callOpenAICompatible(openaiUrl, openaiModel, prompt);
                case "gemini": return callGeminiWithFallback(prompt);
                default:
                    log.warn("Unknown AI provider '{}', falling back to Groq", aiProvider);
                    return callOpenAICompatible(groqUrl, groqModel, prompt);
            }
        } catch (Exception e) {
            log.error("AI call failed: {}", e.getMessage());
            return "AI service temporarily unavailable. Please try again later.";
        }
    }

    // ─── OpenAI-compatible (works for Groq + OpenAI) ─────────────────────────

    private String callOpenAICompatible(String url, String model, String prompt) {
        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(Map.of("role", "user", "content", prompt)),
                "max_tokens", 2048,
                "temperature", 0.7
        );

        String response = webClient.post()
                .uri(url)
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .onStatus(status -> status.value() == 429,
                        r -> r.bodyToMono(String.class)
                                .map(b -> new RuntimeException("429 Rate limited: " + b)))
                .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(),
                        r -> r.bodyToMono(String.class)
                                .map(b -> new RuntimeException(r.statusCode() + " error: " + b)))
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = objectMapper.readTree(response);
            return root.path("choices").get(0)
                    .path("message").path("content").asText("No response generated.");
        } catch (Exception e) {
            log.error("Failed to parse response from {}: {}", url, e.getMessage());
            return "Error parsing AI response.";
        }
    }

    // ─── Gemini with multi-model fallback ─────────────────────────────────────

    private String callGeminiWithFallback(String prompt) {
        for (String model : GEMINI_MODELS) {
            String modelUrl = GEMINI_BASE + model + ":generateContent";
            try {
                String result = callGeminiModel(modelUrl, prompt);
                log.info("AI responded with Gemini model: {}", model);
                return result;
            } catch (Exception e) {
                String msg = e.getMessage() != null ? e.getMessage() : "";
                if (msg.contains("429")) {
                    log.warn("Gemini model {} rate-limited, trying next...", model);
                    try { Thread.sleep(1500); } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                    }
                } else {
                    log.error("Gemini model {} failed: {}", model, msg);
                }
            }
        }
        return "⏳ AI is temporarily rate-limited. Please wait ~1 minute and try again.";
    }

    private String callGeminiModel(String url, String prompt) {
        String fullUrl = url + "?key=" + apiKey;
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("temperature", 0.7, "maxOutputTokens", 2048)
        );

        String response = webClient.post()
                .uri(fullUrl)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .onStatus(status -> status.value() == 429,
                        r -> r.bodyToMono(String.class)
                                .map(b -> new RuntimeException("429 Too Many Requests: " + b)))
                .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(),
                        r -> r.bodyToMono(String.class)
                                .map(b -> new RuntimeException(r.statusCode() + " from Gemini: " + b)))
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = objectMapper.readTree(response);
            return root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText("No response generated.");
        } catch (Exception e) {
            log.error("Failed to parse Gemini response: {}", e.getMessage());
            return "Error parsing AI response.";
        }
    }

    // ─── Prompt builders ──────────────────────────────────────────────────────

    private String buildRepoSummaryPrompt(Repository repo, String readme) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are a technical analyst reviewing a GitHub repository. Analyze the following and provide a comprehensive technical summary.\n\n");
        sb.append("**Repository**: ").append(repo.getFullName()).append("\n");
        sb.append("**Description**: ").append(repo.getDescription()).append("\n");
        sb.append("**Primary Language**: ").append(repo.getPrimaryLanguage()).append("\n");

        if (repo.getLanguages() != null && !repo.getLanguages().isEmpty()) {
            String langs = repo.getLanguages().stream()
                    .map(l -> l.getName())
                    .reduce((a, b) -> a + ", " + b).orElse("");
            sb.append("**All Languages**: ").append(langs).append("\n");
        }
        if (repo.getTopics() != null && !repo.getTopics().isEmpty()) {
            sb.append("**Topics/Tags**: ").append(String.join(", ", repo.getTopics())).append("\n");
        }
        sb.append("**Stars**: ").append(repo.getStargazerCount())
          .append(" | **Forks**: ").append(repo.getForkCount()).append("\n");
        sb.append("**Last Updated**: ").append(repo.getPushedAt()).append("\n\n");

        if (readme != null && !readme.isBlank()) {
            sb.append("**README Content**:\n```\n").append(readme).append("\n```\n\n");
        }

        sb.append("Return ONLY valid JSON (no markdown fences):\n");
        sb.append("{\n");
        sb.append("  \"summary\": \"2-3 sentence high-level overview\",\n");
        sb.append("  \"keyTechnologies\": [\"tech1\", \"tech2\"],\n");
        sb.append("  \"keyFeatures\": [\"feature1\", \"feature2\"],\n");
        sb.append("  \"technicalOverview\": \"Detailed paragraph about architecture and implementation\"\n");
        sb.append("}\n");
        return sb.toString();
    }

    private String buildChatPrompt(String profileContext, String question, List<Map<String, String>> history) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an AI assistant helping users explore a developer's GitHub profile. Answer conversationally and insightfully.\n\n");
        sb.append("**Developer Profile Data**:\n").append(profileContext).append("\n\n");

        if (history != null && !history.isEmpty()) {
            sb.append("**Conversation History**:\n");
            for (Map<String, String> msg : history) {
                String role = msg.getOrDefault("role", "user");
                String content = msg.getOrDefault("content", "");
                sb.append(role.equals("assistant") ? "Assistant: " : "User: ").append(content).append("\n");
            }
            sb.append("\n");
        }

        sb.append("**Current Question**: ").append(question).append("\n\n");
        sb.append("Be helpful, concise, and insightful. Use markdown where appropriate.");
        return sb.toString();
    }

    // ─── Response parser ──────────────────────────────────────────────────────

    private SummarizeResponse parseRepoSummary(String rawResponse, Repository repo) {
        try {
            String cleaned = rawResponse.trim();
            if (cleaned.startsWith("```")) {
                cleaned = cleaned.replaceAll("```json|```", "").trim();
            }
            JsonNode node = objectMapper.readTree(cleaned);
            List<String> technologies = new ArrayList<>();
            List<String> features = new ArrayList<>();
            node.path("keyTechnologies").forEach(t -> technologies.add(t.asText()));
            node.path("keyFeatures").forEach(f -> features.add(f.asText()));

            return SummarizeResponse.builder()
                    .repoUrl(repo.getUrl())
                    .repoName(repo.getFullName())
                    .summary(node.path("summary").asText(rawResponse))
                    .keyTechnologies(technologies)
                    .keyFeatures(features)
                    .technicalOverview(node.path("technicalOverview").asText(""))
                    .build();
        } catch (Exception e) {
            return SummarizeResponse.builder()
                    .repoUrl(repo.getUrl())
                    .repoName(repo.getFullName())
                    .summary(rawResponse)
                    .keyTechnologies(new ArrayList<>())
                    .keyFeatures(new ArrayList<>())
                    .technicalOverview("")
                    .build();
        }
    }
}
