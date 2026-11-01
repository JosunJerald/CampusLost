package com.campuslost.backend.controller;

import com.campuslost.backend.service.CustodyService;
import com.campuslost.backend.service.SmartMatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/custody")
public class CustodyController {

    private final CustodyService custodyService;
    private final SmartMatchService smartMatchService;

    public CustodyController(CustodyService custodyService, SmartMatchService smartMatchService) {
        this.custodyService = custodyService;
        this.smartMatchService = smartMatchService;
    }

    @PostMapping("/generate-token")
    public ResponseEntity<Map<String, String>> generateToken() {
        String token = custodyService.generateVerificationToken();
        Map<String, String> response = new HashMap<>();
        response.put("token", token);
        response.put("status", "SUCCESS");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/match-score")
    public ResponseEntity<Map<String, Object>> calculateMatch(@RequestBody Map<String, String> payload) {
        double score = smartMatchService.calculateSimilarity(
                payload.get("lostTitle"),
                payload.get("lostDescription"),
                payload.get("foundTitle"),
                payload.get("foundDescription"),
                payload.get("lostBuilding"),
                payload.get("foundBuilding"),
                payload.get("lostImageUrl"),
                payload.get("foundImageUrl")
        );

        Map<String, Object> response = new HashMap<>();
        response.put("matchScore", score);
        response.put("eligibleForAutoClaim", score >= 70.0);
        response.put("verifiedBy", "Java Computer Vision & SmartMatch Core");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> checkHealth() {
        Map<String, String> status = new HashMap<>();
        status.put("system", "CampusLost Custody Java Core");
        status.put("status", "UP");
        return ResponseEntity.ok(status);
    }
}