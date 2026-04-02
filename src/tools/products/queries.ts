export const LIST_PRODUCTS_QUERY = `
  query listProducts($first: Int!, $after: String, $query: String) {
    products(first: $first, after: $after, query: $query) {
      edges {
        node {
          id
          title
          handle
          status
          vendor
          productType
          tags
          createdAt
          updatedAt
          totalInventory
          totalVariants: variantsCount { count }
        }
      }
      pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
    }
  }
`;

export const GET_PRODUCT_QUERY = `
  query getProduct($id: ID!) {
    product(id: $id) {
      id
      title
      handle
      descriptionHtml
      status
      vendor
      productType
      tags
      createdAt
      updatedAt
      variants(first: 50) {
        edges {
          node {
            id title price sku barcode inventoryQuantity
            weight weightUnit
            selectedOptions { name value }
          }
        }
        pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
      }
      images(first: 20) {
        edges {
          node { id url altText width height }
        }
        pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
      }
    }
  }
`;

export const CREATE_PRODUCT_MUTATION = `
  mutation productCreate($input: ProductInput!) {
    productCreate(input: $input) {
      product { id title handle status }
      userErrors { field message }
    }
  }
`;

export const UPDATE_PRODUCT_MUTATION = `
  mutation productUpdate($input: ProductInput!) {
    productUpdate(input: $input) {
      product { id title handle status }
      userErrors { field message }
    }
  }
`;

export const DELETE_PRODUCT_MUTATION = `
  mutation productDelete($input: ProductDeleteInput!) {
    productDelete(input: $input) {
      deletedProductId
      userErrors { field message }
    }
  }
`;

export const CREATE_VARIANT_MUTATION = `
  mutation productVariantCreate($input: ProductVariantInput!) {
    productVariantCreate(input: $input) {
      productVariant { id title price sku }
      userErrors { field message }
    }
  }
`;

export const UPDATE_VARIANT_MUTATION = `
  mutation productVariantUpdate($input: ProductVariantInput!) {
    productVariantUpdate(input: $input) {
      productVariant { id title price sku }
      userErrors { field message }
    }
  }
`;

export const DELETE_VARIANT_MUTATION = `
  mutation productVariantDelete($id: ID!) {
    productVariantDelete(id: $id) {
      deletedProductVariantId
      userErrors { field message }
    }
  }
`;

export const LIST_VARIANTS_QUERY = `
  query listVariants($productId: ID!, $first: Int!, $after: String) {
    product(id: $productId) {
      variants(first: $first, after: $after) {
        edges {
          node {
            id title price compareAtPrice sku barcode
            inventoryQuantity weight weightUnit
            selectedOptions { name value }
          }
        }
        pageInfo { hasNextPage hasPreviousPage endCursor startCursor }
      }
    }
  }
`;

export const UPDATE_PRODUCT_OPTIONS_MUTATION = `
  mutation productOptionUpdate($productId: ID!, $option: OptionUpdateInput!, $optionValuesToUpdate: [OptionValueUpdateInput!]) {
    productOptionUpdate(productId: $productId, option: $option, optionValuesToUpdate: $optionValuesToUpdate) {
      product { id options { id name values } }
      userErrors { field message }
    }
  }
`;

export const CREATE_MEDIA_MUTATION = `
  mutation productCreateMedia($productId: ID!, $media: [CreateMediaInput!]!) {
    productCreateMedia(productId: $productId, media: $media) {
      media { ... on MediaImage { id image { url altText } } }
      mediaUserErrors { field message }
    }
  }
`;

export const DELETE_MEDIA_MUTATION = `
  mutation productDeleteMedia($productId: ID!, $mediaIds: [ID!]!) {
    productDeleteMedia(productId: $productId, mediaIds: $mediaIds) {
      deletedMediaIds
      mediaUserErrors { field message }
    }
  }
`;
