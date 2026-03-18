package com.spaceflow.aiengine.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.spaceflow.aiengine.dto.ContextScope;
import com.spaceflow.aiengine.dto.Recommendation;
import com.spaceflow.aiengine.dto.RecommendationExplanation;
import com.spaceflow.aiengine.dto.RecommendationsResponse;
import com.spaceflow.aiengine.dto.TimeRange;
import com.spaceflow.aiengine.service.analytics.BookingUsageBucket;
import com.spaceflow.aiengine.service.analytics.BookingUsageResponse;
import com.spaceflow.aiengine.service.analytics.UtilizationPoint;
import com.spaceflow.aiengine.service.analytics.UtilizationResponse;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Recommendation service powered by Gemini 2.0 Flash.
 *
 * Fetches real analytics data, constructs a structured prompt,
 * calls Gemini, and maps the JSON response to Recommendation DTOs.
 * Falls back to the heuristic service if Gemini is unavailable or fails.
 */
@Service
public class GeminiRecommendationService {

    private static final String SYSTEM_CONTEXT = """
            You are an AI workspace optimization advisor for SpaceFlow — a smart workplace
            platform designed for SMBs and coworking space operators.
            Your role is to analyse real workspace usage data and produce concise,
            actionable recommendations that help operators improve occupancy, reduce
            wasted space, and enhance the employee/member experience.
            All recommendations are advisory and non-authoritative.
            """;

    private final GeminiClient geminiClient;
    private final AnalyticsClient analyticsClient;
    private final HeuristicRecommendationService heuristicFallback;
    private final ObjectMapper objectMapper;

    public GeminiRecommendationService(
            GeminiClient geminiClient,
            AnalyticsClient analyticsClient,
            HeuristicRecommendationService heuristicFallback,
            ObjectMapper objectMapper) {
        this.geminiClient = geminiClient;
        this.analyticsClient = analyticsClient;
        this.heuristicFallback = heuristicFallback;
        this.objectMapper = objectMapper;
    }

    // -------------------------------------------------------------------------
    // Public API
    // -------------------------------------------------------------------------

    public RecommendationsResponse generateRecommendations(
            ContextScope scope, TimeRange timeRange, String focus, Integer limit) {

        if (!geminiClient.isConfigured()) {
            return heuristicFallback.generateRecommendations(scope, timeRange, focus, limit);
        }

        try {
            UtilizationResponse utilization = analyticsClient.getUtilization(
                    scope.getType(), scope.getId(),
                    timeRange.getStart(), timeRange.getEnd(), "daily");

            BookingUsageResponse bookingUsage = analyticsClient.getBookingUsage(
                    scope.getType(), scope.getId(),
                    timeRange.getStart(), timeRange.getEnd(), "daily");

            String prompt = buildRecommendationPrompt(scope, timeRange, focus, utilization, bookingUsage);
            String rawJson = geminiClient.generate(prompt);

            if (rawJson == null || rawJson.isBlank()) {
                return heuristicFallback.generateRecommendations(scope, timeRange, focus, limit);
            }

            List<Recommendation> recommendations = parseRecommendations(rawJson);

            if (recommendations == null || recommendations.isEmpty()) {
                return heuristicFallback.generateRecommendations(scope, timeRange, focus, limit);
            }

            // Assign stable IDs and timestamps
            for (Recommendation rec : recommendations) {
                if (rec.getId() == null || rec.getId().isBlank()) {
                    String category = rec.getCategory() != null ? rec.getCategory() : "ai";
                    rec.setId(category + "-" + UUID.randomUUID());
                }
                if (rec.getCreatedAt() == null) {
                    rec.setCreatedAt(OffsetDateTime.now().toString());
                }
            }

            if (limit != null && limit > 0 && recommendations.size() > limit) {
                recommendations = new ArrayList<>(recommendations.subList(0, limit));
            }

            RecommendationsResponse response = new RecommendationsResponse();
            response.setScope(scope);
            response.setTimeRange(timeRange);
            response.setFocus(focus);
            response.setRecommendations(recommendations);
            return response;

        } catch (Exception e) {
            System.err.println("[GeminiRecommendationService] Error generating recommendations: " + e.getMessage());
            return heuristicFallback.generateRecommendations(scope, timeRange, focus, limit);
        }
    }

    public RecommendationExplanation explain(String recommendationId, String scope) {
        if (!geminiClient.isConfigured()) {
            return heuristicFallback.explain(recommendationId, scope);
        }

        try {
            String prompt = buildExplanationPrompt(recommendationId, scope);
            String rawJson = geminiClient.generate(prompt);

            if (rawJson == null || rawJson.isBlank()) {
                return heuristicFallback.explain(recommendationId, scope);
            }

            return parseExplanation(recommendationId, rawJson);

        } catch (Exception e) {
            System.err.println("[GeminiRecommendationService] Error generating explanation: " + e.getMessage());
            return heuristicFallback.explain(recommendationId, scope);
        }
    }

    // -------------------------------------------------------------------------
    // Prompt builders
    // -------------------------------------------------------------------------

    private String buildRecommendationPrompt(
            ContextScope scope, TimeRange timeRange, String focus,
            UtilizationResponse utilization, BookingUsageResponse bookingUsage) {

        StringBuilder sb = new StringBuilder();
        sb.append(SYSTEM_CONTEXT).append("\n\n");

        sb.append("WORKSPACE CONTEXT:\n");
        sb.append("- Scope type: ").append(scope.getType()).append("\n");
        sb.append("- Scope ID: ").append(scope.getId()).append("\n");
        sb.append("- Time period: ")
                .append(timeRange.getStart() != null ? timeRange.getStart() : "recent")
                .append(" to ")
                .append(timeRange.getEnd() != null ? timeRange.getEnd() : "now")
                .append("\n");
        if (focus != null && !focus.isBlank()) {
            sb.append("- Focus area: ").append(focus).append("\n");
        }

        sb.append("\nUTILIZATION DATA:\n");
        if (utilization != null && utilization.getPoints() != null && !utilization.getPoints().isEmpty()) {
            double avg = utilization.getPoints().stream()
                    .map(UtilizationPoint::getUtilizationPercent)
                    .filter(p -> p != null)
                    .mapToDouble(Double::doubleValue)
                    .average().orElse(0.0);
            long peakBuckets = utilization.getPoints().stream()
                    .filter(p -> p.getUtilizationPercent() != null && p.getUtilizationPercent() >= 0.8)
                    .count();
            long lowBuckets = utilization.getPoints().stream()
                    .filter(p -> p.getUtilizationPercent() != null && p.getUtilizationPercent() < 0.3)
                    .count();
            int total = utilization.getPoints().size();
            sb.append("- Average utilization: ").append(String.format("%.0f%%", avg * 100)).append("\n");
            sb.append("- Periods above 80% (peak): ").append(peakBuckets).append(" of ").append(total).append("\n");
            sb.append("- Periods below 30% (low): ").append(lowBuckets).append(" of ").append(total).append("\n");
        } else {
            sb.append("- No utilization data available for this period.\n");
        }

        sb.append("\nBOOKING vs USAGE DATA:\n");
        if (bookingUsage != null && bookingUsage.getBuckets() != null && !bookingUsage.getBuckets().isEmpty()) {
            long totalBooked = bookingUsage.getBuckets().stream()
                    .filter(b -> b.getBookedCount() != null)
                    .mapToLong(BookingUsageBucket::getBookedCount).sum();
            long totalUsed = bookingUsage.getBuckets().stream()
                    .filter(b -> b.getUsedCount() != null)
                    .mapToLong(BookingUsageBucket::getUsedCount).sum();
            long totalNoShow = bookingUsage.getBuckets().stream()
                    .filter(b -> b.getNoShowCount() != null)
                    .mapToLong(BookingUsageBucket::getNoShowCount).sum();
            sb.append("- Total bookings: ").append(totalBooked).append("\n");
            sb.append("- Total actual usage: ").append(totalUsed).append("\n");
            sb.append("- Total no-shows: ").append(totalNoShow).append("\n");
            if (totalBooked > 0) {
                double usageRatio = (double) totalUsed / totalBooked * 100;
                double noShowRatio = (double) totalNoShow / totalBooked * 100;
                sb.append("- Usage rate: ").append(String.format("%.0f%%", usageRatio)).append("\n");
                sb.append("- No-show rate: ").append(String.format("%.0f%%", noShowRatio)).append("\n");
            }
        } else {
            sb.append("- No booking/usage data available for this period.\n");
        }

        sb.append("""

TASK:
Generate 3 to 5 specific, actionable workspace optimization recommendations based on the data above.

Return ONLY a valid JSON array. No markdown, no code fences, no preamble. Example format:
[
  {
    "title": "short title (max 10 words)",
    "category": "space-optimization | booking-policy | cost-savings | user-experience | capacity-planning",
    "impactLevel": "high | medium | low",
    "confidence": 0.0,
    "description": "2-3 sentence actionable description.",
    "primaryReasons": ["reason 1", "reason 2", "reason 3"]
  }
]
""");

        return sb.toString();
    }

    private String buildExplanationPrompt(String recommendationId, String scope) {
        return SYSTEM_CONTEXT + "\n\n"
                + "A workspace manager is asking why they received recommendation ID: "
                + recommendationId + " for scope: " + scope + ".\n\n"
                + "Provide a clear, concise explanation of this type of workspace recommendation.\n\n"
                + "Return ONLY a valid JSON object. No markdown, no code fences, no preamble:\n"
                + "{\n"
                + "  \"summary\": \"1-2 sentence explanation\",\n"
                + "  \"contributingSignals\": [\"signal 1\", \"signal 2\", \"signal 3\"],\n"
                + "  \"confidenceNotes\": \"brief note about confidence\"\n"
                + "}\n";
    }

    // -------------------------------------------------------------------------
    // Response parsers
    // -------------------------------------------------------------------------

    private List<Recommendation> parseRecommendations(String rawText) {
        String json = extractJson(rawText);
        if (json == null) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<List<Recommendation>>() {});
        } catch (Exception e) {
            System.err.println("[GeminiRecommendationService] Failed to parse recommendations JSON: " + e.getMessage());
            return null;
        }
    }

    private RecommendationExplanation parseExplanation(String recommendationId, String rawText) {
        String json = extractJson(rawText);
        RecommendationExplanation explanation = new RecommendationExplanation();
        explanation.setRecommendationId(recommendationId);

        if (json == null) {
            explanation.setSummary(rawText.length() > 500 ? rawText.substring(0, 500) : rawText);
            explanation.setContributingSignals(List.of());
            return explanation;
        }

        try {
            var node = objectMapper.readTree(json);
            explanation.setSummary(node.path("summary").asText("Explanation not available."));
            explanation.setContributingSignals(List.of());

            var signals = node.path("contributingSignals");
            if (signals.isArray()) {
                List<RecommendationExplanation.ContributingSignal> list = new ArrayList<>();
                signals.forEach(s -> {
                    RecommendationExplanation.ContributingSignal signal =
                            new RecommendationExplanation.ContributingSignal();
                    signal.setLabel(s.asText());
                    signal.setInfluence("");
                    list.add(signal);
                });
                explanation.setContributingSignals(list);
            }

            String confNotes = node.path("confidenceNotes").asText(null);
            if (confNotes != null && !confNotes.isBlank()) {
                RecommendationExplanation.ConfidenceBreakdown breakdown =
                        new RecommendationExplanation.ConfidenceBreakdown();
                breakdown.setNotes(confNotes);
                breakdown.setOverall(0.8);
                explanation.setConfidenceBreakdown(breakdown);
            }

        } catch (Exception e) {
            System.err.println("[GeminiRecommendationService] Failed to parse explanation JSON: " + e.getMessage());
            explanation.setSummary(rawText.length() > 500 ? rawText.substring(0, 500) : rawText);
            explanation.setContributingSignals(List.of());
        }

        return explanation;
    }

    /**
     * Strips markdown code fences if Gemini wraps its response in them,
     * then returns the first top-level JSON structure found.
     */
    private String extractJson(String text) {
        if (text == null) return null;
        String trimmed = text.strip();

        // Strip ```json ... ``` or ``` ... ``` wrappers
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline) {
                trimmed = trimmed.substring(firstNewline + 1, lastFence).strip();
            }
        }

        // Find the start of a JSON array or object
        int arrayStart = trimmed.indexOf('[');
        int objectStart = trimmed.indexOf('{');

        if (arrayStart == -1 && objectStart == -1) return null;

        if (arrayStart != -1 && (objectStart == -1 || arrayStart <= objectStart)) {
            int end = trimmed.lastIndexOf(']');
            return end > arrayStart ? trimmed.substring(arrayStart, end + 1) : null;
        } else {
            int end = trimmed.lastIndexOf('}');
            return end > objectStart ? trimmed.substring(objectStart, end + 1) : null;
        }
    }
}
