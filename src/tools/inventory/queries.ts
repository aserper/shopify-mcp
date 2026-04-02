export const LIST_INVENTORY_LEVELS_QUERY = `
  query listInventoryItems($first: Int!, $after: String) {
    inventoryItems(first: $first, after: $after) {
      edges {
        node {
          id sku tracked
          inventoryLevels(first: 10) {
            edges {
              node {
                id
                quantities(names: ["available", "incoming", "committed", "damaged", "on_hand"]) { name quantity }
                location { id name }
              }
            }
          }
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const ADJUST_INVENTORY_MUTATION = `
  mutation inventoryAdjustQuantities($input: InventoryAdjustQuantitiesInput!) {
    inventoryAdjustQuantities(input: $input) {
      inventoryAdjustmentGroup { reason }
      userErrors { field message }
    }
  }
`;

export const SET_INVENTORY_MUTATION = `
  mutation inventorySetQuantities($input: InventorySetQuantitiesInput!) {
    inventorySetQuantities(input: $input) {
      inventoryAdjustmentGroup { reason }
      userErrors { field message }
    }
  }
`;

export const LIST_INVENTORY_ITEMS_QUERY = `
  query listInventoryItemsDetailed($first: Int!, $after: String, $query: String) {
    inventoryItems(first: $first, after: $after, query: $query) {
      edges {
        node {
          id sku tracked createdAt updatedAt
          variant { id title product { id title } }
          inventoryLevels(first: 10) {
            edges { node { quantities(names: ["available"]) { name quantity } location { id name } } }
          }
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const MOVE_INVENTORY_MUTATION = `
  mutation inventoryMoveQuantities($input: InventoryMoveQuantitiesInput!) {
    inventoryMoveQuantities(input: $input) {
      inventoryAdjustmentGroup { reason }
      userErrors { field message }
    }
  }
`;
