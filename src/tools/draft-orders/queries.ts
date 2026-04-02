export const LIST_DRAFT_ORDERS_QUERY = `
  query listDraftOrders($first: Int!, $after: String, $query: String) {
    draftOrders(first: $first, after: $after, query: $query) {
      edges {
        node {
          id name status createdAt updatedAt
          totalPriceSet { shopMoney { amount currencyCode } }
          customer { id displayName email }
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const GET_DRAFT_ORDER_QUERY = `
  query getDraftOrder($id: ID!) {
    draftOrder(id: $id) {
      id name status email note2 createdAt updatedAt
      totalPriceSet { shopMoney { amount currencyCode } }
      subtotalPriceSet { shopMoney { amount currencyCode } }
      totalTaxSet { shopMoney { amount currencyCode } }
      lineItems(first: 50) { edges { node { title quantity originalUnitPriceSet { shopMoney { amount currencyCode } } } } }
      customer { id displayName email }
      shippingAddress { address1 city province country zip }
      billingAddress { address1 city province country zip }
    }
  }
`;

export const CREATE_DRAFT_ORDER_MUTATION = `
  mutation draftOrderCreate($input: DraftOrderInput!) {
    draftOrderCreate(input: $input) {
      draftOrder { id name status }
      userErrors { field message }
    }
  }
`;

export const UPDATE_DRAFT_ORDER_MUTATION = `
  mutation draftOrderUpdate($id: ID!, $input: DraftOrderInput!) {
    draftOrderUpdate(id: $id, input: $input) {
      draftOrder { id name status }
      userErrors { field message }
    }
  }
`;

export const COMPLETE_DRAFT_ORDER_MUTATION = `
  mutation draftOrderComplete($id: ID!, $paymentPending: Boolean) {
    draftOrderComplete(id: $id, paymentPending: $paymentPending) {
      draftOrder { id order { id name } }
      userErrors { field message }
    }
  }
`;
