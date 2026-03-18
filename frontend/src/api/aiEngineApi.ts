import { aiEngineHttpClient } from "./httpClient";

export interface GetRecommendationsOptions {
  scope: string;
  timeRangeStart?: string;
  timeRangeEnd?: string;
  focus?: string;
  limit?: number;
}

export interface GetRecommendationExplanationOptions {
  recommendationId: string;
  scope?: string;
}

/**
 * AI Engine API client.
 * Provides methods to interact with the SpaceFlow AI Engine service.
 */
export const aiEngineApi = {
  async getRecommendations(
    options: GetRecommendationsOptions
  ): Promise<unknown> {
    const params: Record<string, string | number> = {
      scope: options.scope,
    };

    if (options.timeRangeStart) params.timeRangeStart = options.timeRangeStart;
    if (options.timeRangeEnd) params.timeRangeEnd = options.timeRangeEnd;
    if (options.focus) params.focus = options.focus;
    if (options.limit !== undefined) params.limit = options.limit;

    const response = await aiEngineHttpClient.get("/api/v1/recommendations", {
      params,
    });
    return response.data;
  },

  async getRecommendationExplanation(
    recommendationId: string,
    scope?: string
  ): Promise<unknown> {
    const params: Record<string, string> = {};
    if (scope) params.scope = scope;

    const response = await aiEngineHttpClient.get(
      `/api/v1/recommendations/${recommendationId}/explanation`,
      { params }
    );
    return response.data;
  },
};
