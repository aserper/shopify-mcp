export const LIST_FULFILLMENT_ORDERS_QUERY = `
  query listFulfillmentOrders($orderId: ID!) {
    order(id: $orderId) {
      fulfillmentOrders(first: 50) {
        edges {
          node {
            id status requestStatus assignedLocation { name }
            lineItems(first: 50) { edges { node { id totalQuantity remainingQuantity lineItem { title variant { id title sku } } } } }
          }
        }
      }
    }
  }
`;

export const CREATE_FULFILLMENT_MUTATION = `
  mutation fulfillmentCreate($fulfillment: FulfillmentInput!) {
    fulfillmentCreate(fulfillment: $fulfillment) {
      fulfillment { id status trackingInfo { number url company } createdAt }
      userErrors { field message }
    }
  }
`;

export const CANCEL_FULFILLMENT_MUTATION = `
  mutation fulfillmentCancel($id: ID!) {
    fulfillmentCancel(id: $id) {
      fulfillment { id status }
      userErrors { field message }
    }
  }
`;

export const LIST_FULFILLMENT_SERVICES_QUERY = `
  query {
    shop {
      fulfillmentServices {
        id handle serviceName type
      }
    }
  }
`;
