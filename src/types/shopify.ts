export interface ShopifyGraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
    extensions?: { code: string; documentation?: string };
  }>;
  extensions?: {
    cost: {
      requestedQueryCost: number;
      actualQueryCost: number;
      throttleStatus: { maximumAvailable: number; currentlyAvailable: number; restoreRate: number };
    };
  };
}

export interface MoneyV2 { amount: string; currencyCode: string; }

export interface ShopifyVariant {
  id: string; title: string; price: string; sku: string | null; barcode: string | null;
  inventoryQuantity: number; weight: number | null; weightUnit: string;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface ShopifyImage { id: string; url: string; altText: string | null; width: number; height: number; }

export interface ShopifyAddress {
  id: string; address1: string | null; address2: string | null; city: string | null;
  province: string | null; country: string | null; zip: string | null; phone: string | null;
}

export interface ShopifyProduct {
  id: string; title: string; handle: string; descriptionHtml: string; vendor: string;
  productType: string; status: string; tags: string[]; createdAt: string; updatedAt: string;
  variants: { edges: Array<{ node: ShopifyVariant }>; pageInfo: import("./index.js").PageInfo };
  images: { edges: Array<{ node: ShopifyImage }>; pageInfo: import("./index.js").PageInfo };
}

export interface ShopifyOrder {
  id: string; name: string; email: string | null; phone: string | null;
  createdAt: string; updatedAt: string; cancelledAt: string | null; closedAt: string | null;
  displayFinancialStatus: string; displayFulfillmentStatus: string;
  totalPriceSet: { shopMoney: MoneyV2 }; subtotalPriceSet: { shopMoney: MoneyV2 };
  totalTaxSet: { shopMoney: MoneyV2 }; totalShippingPriceSet: { shopMoney: MoneyV2 };
  note: string | null; tags: string[];
  lineItems: { edges: Array<{ node: ShopifyLineItem }> };
  customer: { id: string; displayName: string; email: string | null } | null;
}

export interface ShopifyLineItem {
  id: string; title: string; quantity: number;
  variant: { id: string; title: string; sku: string | null } | null;
  originalUnitPriceSet: { shopMoney: MoneyV2 }; discountedUnitPriceSet: { shopMoney: MoneyV2 };
}

export interface ShopifyCustomer {
  id: string; firstName: string | null; lastName: string | null; displayName: string;
  email: string | null; phone: string | null; state: string; note: string | null; tags: string[];
  createdAt: string; updatedAt: string; ordersCount: string; totalSpentV2: MoneyV2;
  addresses: Array<ShopifyAddress>;
}

export interface ShopifyCollection {
  id: string; title: string; handle: string; descriptionHtml: string; sortOrder: string;
  ruleSet: { rules: Array<{ column: string; relation: string; condition: string }> } | null;
  productsCount: { count: number }; updatedAt: string;
}

export interface ShopifyLocation {
  id: string; name: string; address: ShopifyAddress; isActive: boolean; fulfillsOnlineOrders: boolean;
}

export interface ShopifyDraftOrder {
  id: string; name: string; status: string; email: string | null; note2: string | null;
  createdAt: string; updatedAt: string;
  totalPriceSet: { shopMoney: MoneyV2 }; subtotalPriceSet: { shopMoney: MoneyV2 }; totalTaxSet: { shopMoney: MoneyV2 };
  lineItems: { edges: Array<{ node: { title: string; quantity: number; originalUnitPriceSet: { shopMoney: MoneyV2 } } }> };
  customer: { id: string; displayName: string; email: string | null } | null;
}
