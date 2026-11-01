package com.campuslost.backend.service;

import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@Service
public class SmartMatchService {

    private final ImageSimilarityService imageSimilarityService;

    public SmartMatchService(ImageSimilarityService imageSimilarityService) {
        this.imageSimilarityService = imageSimilarityService;
    }

    public double calculateSimilarity(
            String lostTitle,
            String lostDesc,
            String foundTitle,
            String foundDesc,
            String lostBuilding,
            String foundBuilding,
            String lostImageUrl,
            String foundImageUrl
    ) {
        if (lostTitle == null || foundTitle == null) return 0.0;

        double textLocationScore = 0.0;

        // 1. Campus Facility / Building matching (30% weight)
        if (lostBuilding != null && foundBuilding != null && lostBuilding.equalsIgnoreCase(foundBuilding)) {
            textLocationScore += 30.0;
        }

        // 2. Keyword & Text Token Matching (70% weight)
        String lostText = (lostTitle + " " + (lostDesc != null ? lostDesc : "")).toLowerCase();
        String foundText = (foundTitle + " " + (foundDesc != null ? foundDesc : "")).toLowerCase();

        Set<String> lostWords = new HashSet<>(Arrays.asList(lostText.split("\\W+")));
        Set<String> foundWords = new HashSet<>(Arrays.asList(foundText.split("\\W+")));

        lostWords.removeIf(w -> w.length() <= 3);
        foundWords.removeIf(w -> w.length() <= 3);

        if (!lostWords.isEmpty()) {
            int matchCount = 0;
            for (String word : lostWords) {
                if (foundWords.contains(word)) {
                    matchCount++;
                }
            }
            textLocationScore += ((double) matchCount / Math.max(lostWords.size(), 1)) * 70.0;
        }

        // 3. Image Vision Matching
        boolean hasImages = (lostImageUrl != null && !lostImageUrl.isBlank()) &&
                            (foundImageUrl != null && !foundImageUrl.isBlank());

        if (hasImages) {
            double imageScore = imageSimilarityService.compareImages(lostImageUrl, foundImageUrl);
            // Blend 50% Text/Location + 50% Visual Image Similarity
            double blended = (textLocationScore * 0.5) + (imageScore * 0.5);
            return Math.min(100.0, Math.round(blended));
        }

        return Math.min(100.0, Math.round(textLocationScore));
    }
}