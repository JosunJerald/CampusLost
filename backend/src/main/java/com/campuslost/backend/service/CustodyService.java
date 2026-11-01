package com.campuslost.backend.service;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;

@Service
public class CustodyService {

    private static final SecureRandom random = new SecureRandom();

    public String generateVerificationToken() {
        int code = 1000 + random.nextInt(9000);
        return code + "-AUTH";
    }

    public boolean verifyTokenMatch(String inputToken, String storedToken) {
        if (inputToken == null || storedToken == null) return false;
        return inputToken.trim().equalsIgnoreCase(storedToken.trim());
    }
}