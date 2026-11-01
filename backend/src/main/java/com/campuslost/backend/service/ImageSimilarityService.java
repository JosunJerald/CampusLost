package com.campuslost.backend.service;

import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.Graphics2D;
import java.awt.Image;
import java.awt.image.BufferedImage;
import java.io.InputStream;
import java.net.URI;

@Service
public class ImageSimilarityService {

    /**
     * Downloads and compares two image URLs using Perceptual Hash (Difference Hash / dHash).
     * Returns a similarity percentage between 0.0 and 100.0.
     */
    public double compareImages(String imageUrl1, String imageUrl2) {
        if (imageUrl1 == null || imageUrl2 == null || imageUrl1.isBlank() || imageUrl2.isBlank()) {
            return 0.0;
        }

        try {
            BufferedImage img1 = fetchAndResize(imageUrl1, 9, 8);
            BufferedImage img2 = fetchAndResize(imageUrl2, 9, 8);

            if (img1 == null || img2 == null) {
                return 0.0;
            }

            long hash1 = computeDifferenceHash(img1);
            long hash2 = computeDifferenceHash(img2);

            // Compute Hamming Distance (number of differing bits)
            int hammingDistance = Long.bitCount(hash1 ^ hash2);

            // 64 bits total. 0 distance = 100% match. 32 distance = 0% match.
            double matchRatio = 1.0 - ((double) hammingDistance / 32.0);
            double percentage = Math.max(0.0, Math.min(100.0, matchRatio * 100.0));

            return Math.round(percentage * 10.0) / 10.0;
        } catch (Exception e) {
            System.err.println("Image comparison failed: " + e.getMessage());
            return 0.0;
        }
    }

    private BufferedImage fetchAndResize(String urlStr, int width, int height) {
        try (InputStream in = URI.create(urlStr).toURL().openStream()) {
            BufferedImage original = ImageIO.read(in);
            if (original == null) return null;

            // Convert to 8x8 grayscale image
            BufferedImage resized = new BufferedImage(width, height, BufferedImage.TYPE_BYTE_GRAY);
            Graphics2D g = resized.createGraphics();
            g.drawImage(original.getScaledInstance(width, height, Image.SCALE_SMOOTH), 0, 0, null);
            g.dispose();
            return resized;
        } catch (Exception e) {
            return null;
        }
    }

    private long computeDifferenceHash(BufferedImage img) {
        long hash = 0;
        for (int y = 0; y < 8; y++) {
            for (int x = 0; x < 8; x++) {
                int left = img.getRaster().getSample(x, y, 0);
                int right = img.getRaster().getSample(x + 1, y, 0);
                if (left > right) {
                    hash |= (1L << (y * 8 + x));
                }
            }
        }
        return hash;
    }
}