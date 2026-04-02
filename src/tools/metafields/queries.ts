export const LIST_METAFIELDS_QUERY = `
  query listMetafields($ownerId: ID!, $first: Int!, $after: String, $namespace: String) {
    node(id: $ownerId) {
      ... on HasMetafields {
        metafields(first: $first, after: $after, namespace: $namespace) {
          edges { node { id namespace key value type createdAt updatedAt } }
          pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
        }
      }
    }
  }
`;

export const GET_METAFIELD_QUERY = `
  query getMetafield($ownerId: ID!, $namespace: String!, $key: String!) {
    node(id: $ownerId) {
      ... on HasMetafields {
        metafield(namespace: $namespace, key: $key) { id namespace key value type createdAt updatedAt }
      }
    }
  }
`;

export const SET_METAFIELD_MUTATION = `
  mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
    metafieldsSet(metafields: $metafields) {
      metafields { id namespace key value type }
      userErrors { field message }
    }
  }
`;

export const DELETE_METAFIELD_MUTATION = `
  mutation metafieldDelete($input: MetafieldDeleteInput!) {
    metafieldDelete(input: $input) {
      deletedId
      userErrors { field message }
    }
  }
`;
