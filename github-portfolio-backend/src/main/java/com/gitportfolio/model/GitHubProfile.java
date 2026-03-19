package com.gitportfolio.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GitHubProfile {
    private String username;
    private String name;
    private String bio;
    private String avatarUrl;
    private String location;
    private String company;
    private String websiteUrl;
    private String twitterUsername;
    private int publicRepos;
    private int followers;
    private int following;
    private int totalStars;
    private String createdAt;
    private List<Repository> repositories;
    private List<String> topLanguages;
}
