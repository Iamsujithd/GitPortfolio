package com.gitportfolio.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SummarizeResponse {
    private String repoUrl;
    private String repoName;
    private String summary;
    private List<String> keyTechnologies;
    private List<String> keyFeatures;
    private String technicalOverview;
}
