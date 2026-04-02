export const LIST_ORDERS_QUERY = `
  query listOrders($first: Int!, $after: String, $query: String) {
    orders(first: $first, after: $after, query: $query) {
      edges {
        node {
          id name createdAt
          displayFinancialStatus displayFulfillmentStatus
          totalPriceSet { shopMoney { amount currencyCode } }
          customer { id displayName email }
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const GET_ORDER_QUERY = `
  query getOrder($id: ID!) {
    order(id: $id) {
      id name email phone createdAt updatedAt cancelledAt closedAt
      displayFinancialStatus displayFulfillmentStatus
      totalPriceSet { shopMoney { amount currencyCode } }
      subtotalPriceSet { shopMoney { amount currencyCode } }
      totalTaxSet { shopMoney { amount currencyCode } }
      totalShippingPriceSet { shopMoney { amount currencyCode } }
      note tags
      lineItems(first: 50) {
        edges {
          node {
            id title quantity
            variant { id title sku }
            originalUnitPriceSet { shopMoney { amount currencyCode } }
            discountedUnitPriceSet { shopMoney { amount currencyCode } }
          }
        }
      }
      customer { id displayName email }
      shippingAddress { address1 address2 city province country zip }
      billingAddress { address1 address2 city province country zip }
      fulfillments { id status trackingInfo { number url company } createdAt }
    }
  }
`;

export const CANCEL_ORDER_MUTATION = `
  mutation orderCancel($orderId: ID!, $reason: OrderCancelReason!, $refund: Boolean, $restock: Boolean, $notifyCustomer: Boolean) {
    orderCancel(orderId: $orderId, reason: $reason, refund: $refund, restock: $restock, notifyCustomer: $notifyCustomer) {
      order { id cancelledAt }
      userErrors { field message }
    }
  }
`;

export const CLOSE_ORDER_MUTATION = `
  mutation orderClose($input: OrderCloseInput!) {
    orderClose(input: $input) {
      order { id closedAt }
      userErrors { field message }
    }
  }
`;

export const REOPEN_ORDER_MUTATION = `
  mutation orderOpen($input: OrderOpenInput!) {
    orderOpen(input: $input) {
      order { id closedAt }
      userErrors { field message }
    }
  }
`;

export const UPDATE_TRACKING_MUTATION = `
  mutation fulfillmentTrackingInfoUpdate($fulfillmentId: ID!, $trackingInfoInput: FulfillmentTrackingInput!) {
    fulfillmentTrackingInfoUpdate(fulfillmentId: $fulfillmentId, trackingInfoInput: $trackingInfoInput) {
      fulfillment { id trackingInfo { number url company } }
      userErrors { field message }
    }
  }
`;

export const CREATE_REFUND_MUTATION = `
  mutation refundCreate($input: RefundInput!) {
    refundCreate(input: $input) {
      refund { id totalRefundedSet { shopMoney { amount currencyCode } } }
      userErrors { field message }
    }
  }
`;

export const CALCULATE_REFUND_QUERY = `
  query suggestedRefund($orderId: ID!) {
    order(id: $orderId) {
      suggestedRefund(suggestFullRefund: true) {
        amountSet { shopMoney { amount currencyCode } }
        subtotalSet { shopMoney { amount currencyCode } }
        totalTaxSet { shopMoney { amount currencyCode } }
        refundLineItems {
          lineItem { id title }
          quantity
          subtotalSet { shopMoney { amount currencyCode } }
        }
      }
    }
  }
`;

export const ORDER_RISKS_QUERY = `
  query orderRisks($id: ID!) {
    order(id: $id) {
      risks { level display message }
    }
  }
`;

export const UPDATE_ORDER_NOTE_MUTATION = `
  mutation orderUpdate($input: OrderInput!) {
    orderUpdate(input: $input) {
      order { id note }
      userErrors { field message }
    }
  }
`;

export const ORDER_TRANSACTIONS_QUERY = `
  query orderTransactions($id: ID!) {
    order(id: $id) {
      transactions { id kind status amountSet { shopMoney { amount currencyCode } } gateway createdAt }
    }
  }
`;
