package com.gitportfolio.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitportfolio.model.GitHubProfile;
import com.gitportfolio.model.LanguageNode;
import com.gitportfolio.model.Repository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class GitHubService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${github.api.graphql-url}")
    private String graphqlUrl;

    @Value("${github.api.rest-url}")
    private String restUrl;

    @Value("${github.api.token}")
    private String githubToken;

    public GitHubService(WebClient webClient, ObjectMapper objectMapper) {
        this.webClient = webClient;
        this.objectMapper = objectMapper;
    }

    /**
     * Extracts GitHub username from a profile URL.
     * Handles: https://github.com/username, github.com/username, username
     */
    public String extractUsername(String profileUrl) {
        if (profileUrl == null || profileUrl.isBlank()) {
            throw new IllegalArgumentException("Profile URL cannot be empty");
        }
        String cleaned = profileUrl.trim()
                .replaceAll("https?://", "")
                .replaceAll("^github\\.com/", "")
                .replaceAll("/$", "")
                .split("/")[0]
                .split("\\?")[0];

        if (cleaned.isBlank()) {
            throw new IllegalArgumentException("Could not extract username from URL: " + profileUrl);
        }
        return cleaned;
    }

    /**
     * Fetches complete GitHub profile + repos via GraphQL.
     */
    public GitHubProfile fetchProfile(String profileUrl) {
        String username = extractUsername(profileUrl);
        String query = buildGraphQLQuery(username);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("query", query);

        try {
            String response = webClient.post()
                    .uri(graphqlUrl)
                    .header("Authorization", "Bearer " + githubToken)
                    .header("Content-Type", "application/json")
                    .header("User-Agent", "GitPortfolio-App/1.0")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return parseGraphQLResponse(response, username);
        } catch (Exception e) {
            log.error("Error fetching GitHub profile for {}: {}", username, e.getMessage());
            // Fallback to REST API if GraphQL fails (e.g., no token)
            return fetchProfileViaRest(username);
        }
    }

    /**
     * Fallback: fetch profile via GitHub REST API (no token needed, but limited)
     */
    private GitHubProfile fetchProfileViaRest(String username) {
        try {
            String userResponse = webClient.get()
                    .uri(restUrl + "/users/" + username)
                    .header("Authorization", githubToken.isBlank() ? "" : "Bearer " + githubToken)
                    .header("User-Agent", "GitPortfolio-App/1.0")
                    .header("Accept", "application/vnd.github.v3+json")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            String reposResponse = webClient.get()
                    .uri(restUrl + "/users/" + username + "/repos?sort=updated&per_page=30&type=public")
                    .header("Authorization", githubToken.isBlank() ? "" : "Bearer " + githubToken)
                    .header("User-Agent", "GitPortfolio-App/1.0")
                    .header("Accept", "application/vnd.github.v3+json")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            return parseRestResponse(userResponse, reposResponse, username);
        } catch (Exception e) {
            log.error("REST API fallback also failed for {}: {}", username, e.getMessage());
            throw new RuntimeException("Failed to fetch GitHub profile for user: " + username, e);
        }
    }

    private GitHubProfile parseRestResponse(String userJson, String reposJson, String username) {
        try {
            JsonNode user = objectMapper.readTree(userJson);
            JsonNode reposArray = objectMapper.readTree(reposJson);

            List<Repository> repos = new ArrayList<>();
            Map<String, Integer> languageCount = new HashMap<>();

            for (JsonNode repo : reposArray) {
                String lang = repo.path("language").isNull() ? null : repo.path("language").asText();
                if (lang != null) {
                    languageCount.merge(lang, 1, Integer::sum);
                }

                Repository r = Repository.builder()
                        .id(repo.path("id").asText())
                        .name(repo.path("name").asText())
                        .fullName(repo.path("full_name").asText())
                        .description(repo.path("description").isNull() ? "" : repo.path("description").asText())
                        .url(repo.path("html_url").asText())
                        .homepageUrl(repo.path("homepage").isNull() ? "" : repo.path("homepage").asText())
                        .stargazerCount(repo.path("stargazers_count").asInt())
                        .forkCount(repo.path("forks_count").asInt())
                        .watchersCount(repo.path("watchers_count").asInt())
                        .primaryLanguage(lang)
                        .languages(lang != null ? List.of(LanguageNode.builder().name(lang).build()) : List.of())
                        .topics(parseTopicsFromNode(repo.path("topics")))
                        .pushedAt(repo.path("pushed_at").asText())
                        .createdAt(repo.path("created_at").asText())
                        .updatedAt(repo.path("updated_at").asText())
                        .isFork(repo.path("fork").asBoolean())
                        .isArchived(repo.path("archived").asBoolean())
                        .openIssuesCount(repo.path("open_issues_count").asInt())
                        .defaultBranch(repo.path("default_branch").asText())
                        .build();
                repos.add(r);
            }

            int totalStars = repos.stream().mapToInt(Repository::getStargazerCount).sum();
            List<String> topLanguages = languageCount.entrySet().stream()
                    .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                    .limit(10)
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toList());

            return GitHubProfile.builder()
                    .username(username)
                    .name(user.path("name").isNull() ? username : user.path("name").asText())
                    .bio(user.path("bio").isNull() ? "" : user.path("bio").asText())
                    .avatarUrl(user.path("avatar_url").asText())
                    .location(user.path("location").isNull() ? "" : user.path("location").asText())
                    .company(user.path("company").isNull() ? "" : user.path("company").asText())
                    .websiteUrl(user.path("blog").isNull() ? "" : user.path("blog").asText())
                    .twitterUsername(user.path("twitter_username").isNull() ? "" : user.path("twitter_username").asText())
                    .publicRepos(user.path("public_repos").asInt())
                    .followers(user.path("followers").asInt())
                    .following(user.path("following").asInt())
                    .totalStars(totalStars)
                    .createdAt(user.path("created_at").asText())
                    .repositories(repos)
                    .topLanguages(topLanguages)
                    .build();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse REST API response", e);
        }
    }

    private List<String> parseTopicsFromNode(JsonNode topicsNode) {
        List<String> topics = new ArrayList<>();
        if (topicsNode != null && topicsNode.isArray()) {
            topicsNode.forEach(t -> topics.add(t.asText()));
        }
        return topics;
    }

    private GitHubProfile parseGraphQLResponse(String responseJson, String username) {
        try {
            JsonNode root = objectMapper.readTree(responseJson);

            if (root.has("errors")) {
                log.warn("GraphQL returned errors: {}", root.path("errors"));
                throw new RuntimeException("GraphQL error");
            }

            JsonNode user = root.path("data").path("user");
            if (user.isMissingNode()) {
                throw new RuntimeException("User not found in GraphQL response");
            }

            List<Repository> repos = new ArrayList<>();
            Map<String, Integer> languageCount = new HashMap<>();

            JsonNode edges = user.path("repositories").path("edges");
            for (JsonNode edge : edges) {
                JsonNode node = edge.path("node");

                String primaryLang = node.path("primaryLanguage").path("name").asText(null);
                List<LanguageNode> langs = new ArrayList<>();

                JsonNode langEdges = node.path("languages").path("edges");
                for (JsonNode langEdge : langEdges) {
                    JsonNode langNode = langEdge.path("node");
                    LanguageNode ln = LanguageNode.builder()
                            .name(langNode.path("name").asText())
                            .color(langNode.path("color").asText())
                            .size(langEdge.path("size").asInt())
                            .build();
                    langs.add(ln);
                    languageCount.merge(ln.getName(), 1, Integer::sum);
                }

                List<String> topics = new ArrayList<>();
                node.path("repositoryTopics").path("nodes")
                        .forEach(t -> topics.add(t.path("topic").path("name").asText()));

                Repository repo = Repository.builder()
                        .id(node.path("id").asText())
                        .name(node.path("name").asText())
                        .fullName(username + "/" + node.path("name").asText())
                        .description(node.path("description").asText(""))
                        .url(node.path("url").asText())
                        .homepageUrl(node.path("homepageUrl").asText(""))
                        .stargazerCount(node.path("stargazerCount").asInt())
                        .forkCount(node.path("forkCount").asInt())
                        .watchersCount(node.path("watchers").path("totalCount").asInt())
                        .primaryLanguage(primaryLang)
                        .languages(langs)
                        .topics(topics)
                        .pushedAt(node.path("pushedAt").asText())
                        .createdAt(node.path("createdAt").asText())
                        .updatedAt(node.path("updatedAt").asText())
                        .isFork(node.path("isFork").asBoolean())
                        .isArchived(node.path("isArchived").asBoolean())
                        .openIssuesCount(node.path("issues").path("totalCount").asInt())
                        .defaultBranch(node.path("defaultBranchRef").path("name").asText("main"))
                        .build();
                repos.add(repo);
            }

            int totalStars = repos.stream().mapToInt(Repository::getStargazerCount).sum();
            List<String> topLanguages = languageCount.entrySet().stream()
                    .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                    .limit(10)
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toList());

            return GitHubProfile.builder()
                    .username(username)
                    .name(user.path("name").asText(username))
                    .bio(user.path("bio").asText(""))
                    .avatarUrl(user.path("avatarUrl").asText())
                    .location(user.path("location").asText(""))
                    .company(user.path("company").asText(""))
                    .websiteUrl(user.path("websiteUrl").asText(""))
                    .twitterUsername(user.path("twitterUsername").asText(""))
                    .publicRepos(user.path("repositories").path("totalCount").asInt())
                    .followers(user.path("followers").path("totalCount").asInt())
                    .following(user.path("following").path("totalCount").asInt())
                    .totalStars(totalStars)
                    .createdAt(user.path("createdAt").asText())
                    .repositories(repos)
                    .topLanguages(topLanguages)
                    .build();

        } catch (Exception e) {
            log.error("Error parsing GraphQL response: {}", e.getMessage());
            throw new RuntimeException("Failed to parse GitHub GraphQL response", e);
        }
    }

    private String buildGraphQLQuery(String username) {
        return """
                {
                  user(login: "%s") {
                    name
                    bio
                    avatarUrl
                    location
                    company
                    websiteUrl
                    twitterUsername
                    createdAt
                    followers { totalCount }
                    following { totalCount }
                    repositories(first: 50, orderBy: {field: STARGAZERS, direction: DESC}, privacy: PUBLIC) {
                      totalCount
                      edges {
                        node {
                          id
                          name
                          description
                          url
                          homepageUrl
                          stargazerCount
                          forkCount
                          pushedAt
                          createdAt
                          updatedAt
                          isFork
                          isArchived
                          primaryLanguage { name color }
                          languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
                            edges {
                              node { name color }
                              size
                            }
                          }
                          repositoryTopics(first: 15) {
                            nodes { topic { name } }
                          }
                          watchers { totalCount }
                          issues(states: OPEN) { totalCount }
                          defaultBranchRef { name }
                        }
                      }
                    }
                  }
                }
                """.formatted(username);
    }

    /**
     * Fetches repo README for AI summarization context.
     */
    public String fetchReadme(String owner, String repo) {
        try {
            String content = webClient.get()
                    .uri(restUrl + "/repos/" + owner + "/" + repo + "/readme")
                    .header("Authorization", githubToken.isBlank() ? "" : "Bearer " + githubToken)
                    .header("User-Agent", "GitPortfolio-App/1.0")
                    .header("Accept", "application/vnd.github.v3.raw")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
            // Limit to first 4000 chars to stay within AI context
            return content != null && content.length() > 4000 ? content.substring(0, 4000) + "..." : content;
        } catch (Exception e) {
            log.warn("Could not fetch README for {}/{}: {}", owner, repo, e.getMessage());
            return "";
        }
    }
}
