import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import {
  LIST_PRODUCTS_QUERY, GET_PRODUCT_QUERY, CREATE_PRODUCT_MUTATION, UPDATE_PRODUCT_MUTATION,
  DELETE_PRODUCT_MUTATION, LIST_VARIANTS_QUERY, CREATE_VARIANT_MUTATION, UPDATE_VARIANT_MUTATION,
  DELETE_VARIANT_MUTATION, UPDATE_PRODUCT_OPTIONS_MUTATION, CREATE_MEDIA_MUTATION, DELETE_MEDIA_MUTATION,
} from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-products",
    description: "List products in the store with optional filtering by status, vendor, product type, or tag. Returns paginated results with basic product info. Use search-products for text search.",
    inputSchema: {
      type: "object",
      properties: {
        first: { type: "number", description: "Number of products to return (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor from previous response" },
        status: { type: "string", enum: ["ACTIVE", "ARCHIVED", "DRAFT"], description: "Filter by product status" },
        vendor: { type: "string", description: "Filter by vendor name" },
        product_type: { type: "string", description: "Filter by product type" },
      },
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const queryParts: string[] = [];
      if (args.status) queryParts.push(`status:${args.status}`);
      if (args.vendor) queryParts.push(`vendor:"${args.vendor}"`);
      if (args.product_type) queryParts.push(`product_type:"${args.product_type}"`);
      const queryStr = queryParts.length > 0 ? queryParts.join(" AND ") : undefined;

      const result = await client.query<{ products: any }>(LIST_PRODUCTS_QUERY, { ...pagination, query: queryStr });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);

      const products = result.data!.products;
      const items = products.edges.map((e: any) => ({
        ...e.node,
        totalVariants: e.node.totalVariants?.count,
      }));
      return formatListResponse(items, formatPageInfo(products.pageInfo));
    },
  },
  {
    name: "get-product",
    description: "Get full details of a single product by its Shopify ID, including variants, images, and all metadata.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify product GID (e.g. gid://shopify/Product/123)" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ product: any }>(GET_PRODUCT_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.product) return formatErrorResponse("Product not found");
      const p = result.data.product;
      return formatSuccess({
        ...p,
        variants: p.variants.edges.map((e: any) => e.node),
        images: p.images.edges.map((e: any) => e.node),
      });
    },
  },
  {
    name: "create-product",
    description: "Create a new product. At minimum provide a title. Optionally set description, vendor, product type, status, tags, and variants.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Product title" },
        descriptionHtml: { type: "string", description: "Product description (HTML)" },
        vendor: { type: "string", description: "Product vendor" },
        productType: { type: "string", description: "Product type" },
        status: { type: "string", enum: ["ACTIVE", "ARCHIVED", "DRAFT"], description: "Product status (default DRAFT)" },
        tags: { type: "array", items: { type: "string" }, description: "Product tags" },
      },
      required: ["title"],
    },
    handler: async (client, args) => {
      const input: Record<string, unknown> = { title: args.title };
      if (args.descriptionHtml) input.descriptionHtml = args.descriptionHtml;
      if (args.vendor) input.vendor = args.vendor;
      if (args.productType) input.productType = args.productType;
      if (args.status) input.status = args.status;
      if (args.tags) input.tags = args.tags;

      const result = await client.query<{ productCreate: any }>(CREATE_PRODUCT_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productCreate);
    },
  },
  {
    name: "update-product",
    description: "Update an existing product's fields. Provide the product ID and any fields to change.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify product GID" },
        title: { type: "string", description: "New title" },
        descriptionHtml: { type: "string", description: "New description (HTML)" },
        vendor: { type: "string", description: "New vendor" },
        productType: { type: "string", description: "New product type" },
        status: { type: "string", enum: ["ACTIVE", "ARCHIVED", "DRAFT"], description: "New status" },
        tags: { type: "array", items: { type: "string" }, description: "New tags (replaces all)" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const { id, ...fields } = args;
      const input = { id, ...fields };
      const result = await client.query<{ productUpdate: any }>(UPDATE_PRODUCT_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productUpdate);
    },
  },
  {
    name: "delete-product",
    description: "Permanently delete a product. This cannot be undone.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify product GID to delete" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ productDelete: any }>(DELETE_PRODUCT_MUTATION, { input: { id: args.id } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productDelete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productDelete);
    },
  },
  {
    name: "search-products",
    description: "Search products by free-text query. Searches across title, description, vendor, tags, etc. Returns paginated results.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query (e.g. 'blue shirt', 'vendor:Nike')" },
        first: { type: "number", description: "Number of results (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
      },
      required: ["query"],
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ products: any }>(LIST_PRODUCTS_QUERY, { ...pagination, query: args.query });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);

      const products = result.data!.products;
      const items = products.edges.map((e: any) => ({
        ...e.node,
        totalVariants: e.node.totalVariants?.count,
      }));
      return formatListResponse(items, formatPageInfo(products.pageInfo));
    },
  },
  {
    name: "list-product-variants",
    description: "List all variants for a specific product with price, SKU, inventory, and option values.",
    inputSchema: {
      type: "object",
      properties: {
        productId: { type: "string", description: "Shopify product GID" },
        first: { type: "number", description: "Number of variants (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
      },
      required: ["productId"],
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ product: { variants: any } }>(LIST_VARIANTS_QUERY, { productId: args.productId, ...pagination });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.product) return formatErrorResponse("Product not found");

      const variants = result.data.product.variants;
      return formatListResponse(variants.edges.map((e: any) => e.node), formatPageInfo(variants.pageInfo));
    },
  },
  {
    name: "create-product-variant",
    description: "Add a new variant to an existing product. Specify price, SKU, and option values.",
    inputSchema: {
      type: "object",
      properties: {
        productId: { type: "string", description: "Shopify product GID" },
        price: { type: "string", description: "Variant price (e.g. '29.99')" },
        sku: { type: "string", description: "SKU code" },
        barcode: { type: "string", description: "Barcode" },
        options: { type: "array", items: { type: "string" }, description: "Option values (e.g. ['Large', 'Blue'])" },
        weight: { type: "number", description: "Weight value" },
        weightUnit: { type: "string", enum: ["KILOGRAMS", "GRAMS", "POUNDS", "OUNCES"], description: "Weight unit" },
      },
      required: ["productId", "price"],
    },
    handler: async (client, args) => {
      const input: Record<string, unknown> = { productId: args.productId, price: args.price };
      if (args.sku) input.sku = args.sku;
      if (args.barcode) input.barcode = args.barcode;
      if (args.options) input.options = args.options;
      if (args.weight) input.weight = args.weight;
      if (args.weightUnit) input.weightUnit = args.weightUnit;

      const result = await client.query<{ productVariantCreate: any }>(CREATE_VARIANT_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productVariantCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productVariantCreate);
    },
  },
  {
    name: "update-product-variant",
    description: "Update a product variant's price, SKU, weight, or other attributes.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify variant GID" },
        price: { type: "string", description: "New price" },
        sku: { type: "string", description: "New SKU" },
        barcode: { type: "string", description: "New barcode" },
        weight: { type: "number", description: "New weight" },
        weightUnit: { type: "string", enum: ["KILOGRAMS", "GRAMS", "POUNDS", "OUNCES"] },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const { id, ...fields } = args;
      const input = { id, ...fields };
      const result = await client.query<{ productVariantUpdate: any }>(UPDATE_VARIANT_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productVariantUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productVariantUpdate);
    },
  },
  {
    name: "delete-product-variant",
    description: "Delete a product variant. A product must have at least one variant.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify variant GID to delete" },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ productVariantDelete: any }>(DELETE_VARIANT_MUTATION, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productVariantDelete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productVariantDelete);
    },
  },
  {
    name: "manage-product-options",
    description: "Update a product option (e.g. rename 'Size' to 'Fit', update option values). Use get-product first to see current options.",
    inputSchema: {
      type: "object",
      properties: {
        productId: { type: "string", description: "Shopify product GID" },
        optionId: { type: "string", description: "Option GID to update" },
        name: { type: "string", description: "New option name (e.g. 'Size', 'Color')" },
        optionValuesToUpdate: {
          type: "array",
          items: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } } },
          description: "Option values to update (id + new name)",
        },
      },
      required: ["productId", "optionId"],
    },
    handler: async (client, args) => {
      const option: Record<string, unknown> = { id: args.optionId };
      if (args.name) option.name = args.name;

      const result = await client.query<{ productOptionUpdate: any }>(UPDATE_PRODUCT_OPTIONS_MUTATION, {
        productId: args.productId,
        option,
        optionValuesToUpdate: args.optionValuesToUpdate || [],
      });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.productOptionUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.productOptionUpdate);
    },
  },
  {
    name: "manage-product-images",
    description: "Add or remove product images. To add: provide image URLs. To remove: provide media IDs (get them from get-product).",
    inputSchema: {
      type: "object",
      properties: {
        productId: { type: "string", description: "Shopify product GID" },
        action: { type: "string", enum: ["add", "remove"], description: "Whether to add or remove images" },
        imageUrls: { type: "array", items: { type: "string" }, description: "URLs of images to add (for action=add)" },
        mediaIds: { type: "array", items: { type: "string" }, description: "Media GIDs to remove (for action=remove)" },
      },
      required: ["productId", "action"],
    },
    handler: async (client, args) => {
      if (args.action === "add") {
        const media = ((args.imageUrls as string[]) || []).map((url: string) => ({
          mediaContentType: "IMAGE",
          originalSource: url,
        }));
        const result = await client.query<{ productCreateMedia: any }>(CREATE_MEDIA_MUTATION, { productId: args.productId, media });
        const error = extractGraphQLErrors(result);
        if (error) return formatErrorResponse(error);
        const userError = formatUserErrors(result.data!.productCreateMedia.mediaUserErrors);
        if (userError) return formatErrorResponse(userError);
        return formatSuccess(result.data!.productCreateMedia);
      } else {
        const result = await client.query<{ productDeleteMedia: any }>(DELETE_MEDIA_MUTATION, { productId: args.productId, mediaIds: args.mediaIds });
        const error = extractGraphQLErrors(result);
        if (error) return formatErrorResponse(error);
        const userError = formatUserErrors(result.data!.productDeleteMedia.mediaUserErrors);
        if (userError) return formatErrorResponse(userError);
        return formatSuccess(result.data!.productDeleteMedia);
      }
    },
  },
];

export const productsModule: DomainModule = { tools };
registerDomain(productsModule);
