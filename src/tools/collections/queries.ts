export const LIST_COLLECTIONS_QUERY = `
  query listCollections($first: Int!, $after: String) {
    collections(first: $first, after: $after) {
      edges {
        node { id title handle descriptionHtml sortOrder productsCount { count } updatedAt ruleSet { rules { column relation condition } } }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const GET_COLLECTION_QUERY = `
  query getCollection($id: ID!) {
    collection(id: $id) {
      id title handle descriptionHtml sortOrder productsCount { count } updatedAt
      ruleSet { rules { column relation condition } }
      products(first: 50) { edges { node { id title handle status } } pageInfo { hasNextPage endCursor } }
    }
  }
`;

export const CREATE_COLLECTION_MUTATION = `
  mutation collectionCreate($input: CollectionInput!) {
    collectionCreate(input: $input) {
      collection { id title handle }
      userErrors { field message }
    }
  }
`;

export const UPDATE_COLLECTION_MUTATION = `
  mutation collectionUpdate($input: CollectionInput!) {
    collectionUpdate(input: $input) {
      collection { id title handle }
      userErrors { field message }
    }
  }
`;

export const ADD_PRODUCTS_MUTATION = `
  mutation collectionAddProducts($id: ID!, $productIds: [ID!]!) {
    collectionAddProducts(id: $id, productIds: $productIds) {
      collection { id title productsCount { count } }
      userErrors { field message }
    }
  }
`;

export const REMOVE_PRODUCTS_MUTATION = `
  mutation collectionRemoveProducts($id: ID!, $productIds: [ID!]!) {
    collectionRemoveProducts(id: $id, productIds: $productIds) {
      userErrors { field message }
    }
  }
`;
