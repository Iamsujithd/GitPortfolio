package com.gitportfolio.service;

import com.gitportfolio.dto.ChatMessage;
import com.gitportfolio.dto.ChatRequest;
import com.gitportfolio.dto.ChatResponse;
import com.gitportfolio.model.GitHubProfile;
import com.gitportfolio.model.Repository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final GitHubService gitHubService;
    private final AiService aiService;

    public ChatResponse processChat(ChatRequest request) {
        // Fetch the profile to build context
        GitHubProfile profile = gitHubService.fetchProfile(request.getProfileUrl());
        String profileContext = buildProfileContext(profile);

        // Convert history to the format AiService expects
        List<Map<String, String>> history = new ArrayList<>();
        if (request.getHistory() != null) {
            for (ChatMessage msg : request.getHistory()) {
                history.add(Map.of("role", msg.getRole(), "content", msg.getContent()));
            }
        }

        String answer = aiService.chat(profileContext, request.getMessage(), history);

        return ChatResponse.builder()
                .answer(answer)
                .profileUrl(request.getProfileUrl())
                .build();
    }

    private String buildProfileContext(GitHubProfile profile) {
        StringBuilder sb = new StringBuilder();
        sb.append("Developer: ").append(profile.getName()).append(" (@").append(profile.getUsername()).append(")\n");
        if (profile.getBio() != null && !profile.getBio().isBlank()) {
            sb.append("Bio: ").append(profile.getBio()).append("\n");
        }
        if (profile.getLocation() != null && !profile.getLocation().isBlank()) {
            sb.append("Location: ").append(profile.getLocation()).append("\n");
        }
        if (profile.getCompany() != null && !profile.getCompany().isBlank()) {
            sb.append("Company: ").append(profile.getCompany()).append("\n");
        }
        sb.append("Public Repos: ").append(profile.getPublicRepos()).append("\n");
        sb.append("Followers: ").append(profile.getFollowers()).append(" | Following: ").append(profile.getFollowing()).append("\n");
        sb.append("Total Stars: ").append(profile.getTotalStars()).append("\n");
        sb.append("Top Languages: ").append(String.join(", ", profile.getTopLanguages())).append("\n\n");

        sb.append("Repositories (top 20 by stars):\n");
        List<Repository> topRepos = profile.getRepositories().stream()
                .sorted((a, b) -> Integer.compare(b.getStargazerCount(), a.getStargazerCount()))
                .limit(20)
                .collect(Collectors.toList());

        for (Repository r : topRepos) {
            sb.append("- **").append(r.getName()).append("**");
            if (r.getDescription() != null && !r.getDescription().isBlank()) {
                sb.append(": ").append(r.getDescription());
            }
            sb.append(" [★").append(r.getStargazerCount()).append("]");
            if (r.getPrimaryLanguage() != null) {
                sb.append(" [").append(r.getPrimaryLanguage()).append("]");
            }
            if (r.getTopics() != null && !r.getTopics().isEmpty()) {
                sb.append(" Topics: ").append(String.join(", ", r.getTopics()));
            }
            sb.append("\n");
        }

        return sb.toString();
    }
}
