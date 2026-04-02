export const LIST_MARKETING_EVENTS_QUERY = `
  query listMarketingEvents($first: Int!, $after: String) {
    marketingEvents(first: $first, after: $after) {
      edges { node { id type startedAt endedAt channel description manageUrl previewUrl } }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const LIST_MARKETING_ACTIVITIES_QUERY = `
  query listMarketingActivities($first: Int!, $after: String) {
    marketingActivities(first: $first, after: $after) {
      edges { node { id title activityType status createdAt updatedAt budget { budgetType } marketingEvent { id } } }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const CREATE_MARKETING_EVENT_MUTATION = `
  mutation marketingEventCreate($input: MarketingEventInput!) {
    marketingEventCreate(input: $input) {
      marketingEvent { id }
      userErrors { field message }
    }
  }
`;
