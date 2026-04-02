export const LIST_CUSTOMERS_QUERY = `
  query listCustomers($first: Int!, $after: String, $query: String) {
    customers(first: $first, after: $after, query: $query) {
      edges {
        node {
          id displayName email phone state
          createdAt updatedAt
          ordersCount
          totalSpentV2: amountSpent { amount currencyCode }
          tags
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const GET_CUSTOMER_QUERY = `
  query getCustomer($id: ID!) {
    customer(id: $id) {
      id firstName lastName displayName email phone state
      note tags createdAt updatedAt
      ordersCount
      totalSpentV2: amountSpent { amount currencyCode }
      addresses { id address1 address2 city province country zip phone }
      defaultAddress { id address1 city province country zip }
    }
  }
`;

export const CREATE_CUSTOMER_MUTATION = `
  mutation customerCreate($input: CustomerInput!) {
    customerCreate(input: $input) {
      customer { id displayName email }
      userErrors { field message }
    }
  }
`;

export const UPDATE_CUSTOMER_MUTATION = `
  mutation customerUpdate($input: CustomerInput!) {
    customerUpdate(input: $input) {
      customer { id displayName email }
      userErrors { field message }
    }
  }
`;

export const DELETE_CUSTOMER_MUTATION = `
  mutation customerDelete($input: CustomerDeleteInput!) {
    customerDelete(input: $input) {
      deletedCustomerId
      userErrors { field message }
    }
  }
`;

export const MERGE_CUSTOMERS_MUTATION = `
  mutation customerMerge($customerOneId: ID!, $customerTwoId: ID!, $customerOneStaysId: ID!) {
    customerMerge(customerOneId: $customerOneId, customerTwoId: $customerTwoId, customerOneStaysId: $customerOneStaysId) {
      resultingCustomerId
      userErrors { field message }
    }
  }
`;
