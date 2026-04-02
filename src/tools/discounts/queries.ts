export const LIST_DISCOUNT_CODES_QUERY = `
  query listDiscountCodes($first: Int!, $after: String) {
    codeDiscountNodes(first: $first, after: $after) {
      edges {
        node {
          id
          codeDiscount {
            ... on DiscountCodeBasic {
              title status startsAt endsAt
              codes(first: 5) { edges { node { code } } }
              customerGets { value { ... on DiscountPercentage { percentage } ... on DiscountAmount { amount { amount currencyCode } } } }
            }
            ... on DiscountCodeBxgy {
              title status startsAt endsAt
              codes(first: 5) { edges { node { code } } }
            }
            ... on DiscountCodeFreeShipping {
              title status startsAt endsAt
              codes(first: 5) { edges { node { code } } }
            }
          }
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const CREATE_DISCOUNT_CODE_MUTATION = `
  mutation discountCodeBasicCreate($basicCodeDiscount: DiscountCodeBasicInput!) {
    discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
      codeDiscountNode { id codeDiscount { ... on DiscountCodeBasic { title status } } }
      userErrors { field message }
    }
  }
`;

export const UPDATE_DISCOUNT_CODE_MUTATION = `
  mutation discountCodeBasicUpdate($id: ID!, $basicCodeDiscount: DiscountCodeBasicInput!) {
    discountCodeBasicUpdate(id: $id, basicCodeDiscount: $basicCodeDiscount) {
      codeDiscountNode { id }
      userErrors { field message }
    }
  }
`;

export const DELETE_DISCOUNT_CODE_MUTATION = `
  mutation discountCodeDelete($id: ID!) {
    discountCodeDelete(id: $id) {
      deletedCodeDiscountId
      userErrors { field message }
    }
  }
`;

export const CREATE_AUTOMATIC_DISCOUNT_MUTATION = `
  mutation discountAutomaticBasicCreate($automaticBasicDiscount: DiscountAutomaticBasicInput!) {
    discountAutomaticBasicCreate(automaticBasicDiscount: $automaticBasicDiscount) {
      automaticDiscountNode { id automaticDiscount { ... on DiscountAutomaticBasic { title status } } }
      userErrors { field message }
    }
  }
`;

export const DELETE_AUTOMATIC_DISCOUNT_MUTATION = `
  mutation discountAutomaticDelete($id: ID!) {
    discountAutomaticDelete(id: $id) {
      deletedAutomaticDiscountId
      userErrors { field message }
    }
  }
`;
