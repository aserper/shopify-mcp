export const LIST_LOCATIONS_QUERY = `
  query listLocations($first: Int!, $after: String) {
    locations(first: $first, after: $after) {
      edges { node { id name isActive fulfillsOnlineOrders address { address1 address2 city province country zip phone } } }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const GET_LOCATION_QUERY = `
  query getLocation($id: ID!) {
    location(id: $id) { id name isActive fulfillsOnlineOrders address { address1 address2 city province country zip phone } }
  }
`;

export const LOCATION_INVENTORY_QUERY = `
  query locationInventory($id: ID!, $first: Int!, $after: String) {
    location(id: $id) {
      inventoryLevels(first: $first, after: $after) {
        edges { node { id quantities(names: ["available", "incoming", "committed"]) { name quantity } item { id sku variant { id title product { id title } } } } }
        pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
      }
    }
  }
`;
