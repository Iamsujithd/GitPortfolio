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
public class Repository {
    private String id;
    private String name;
    private String fullName;
    private String description;
    private String url;
    private String homepageUrl;
    private int stargazerCount;
    private int forkCount;
    private int watchersCount;
    private String primaryLanguage;
    private List<LanguageNode> languages;
    private List<String> topics;
    private String pushedAt;
    private String createdAt;
    private String updatedAt;
    private boolean isFork;
    private boolean isArchived;
    private int openIssuesCount;
    private String defaultBranch;
    private String readmeSnippet;
}
