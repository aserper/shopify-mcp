import { registerDomain } from "../index.js";
import type { ToolDefinition, DomainModule } from "../index.js";
import {
  LIST_CUSTOMERS_QUERY, GET_CUSTOMER_QUERY, CREATE_CUSTOMER_MUTATION,
  UPDATE_CUSTOMER_MUTATION, DELETE_CUSTOMER_MUTATION, MERGE_CUSTOMERS_MUTATION,
} from "./queries.js";
import { formatSuccess, formatListResponse } from "../../utils/formatters.js";
import { formatErrorResponse, extractGraphQLErrors, formatUserErrors } from "../../utils/errors.js";
import { buildPaginationArgs, formatPageInfo } from "../../utils/pagination.js";

const tools: ToolDefinition[] = [
  {
    name: "list-customers",
    description: "List customers with optional search. Returns display name, email, order count, and total spent.",
    inputSchema: {
      type: "object",
      properties: {
        first: { type: "number", description: "Number of customers (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
        query: { type: "string", description: "Search query (name, email, etc.)" },
      },
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ customers: any }>(LIST_CUSTOMERS_QUERY, { ...pagination, query: args.query });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const customers = result.data!.customers;
      return formatListResponse(customers.edges.map((e: any) => e.node), formatPageInfo(customers.pageInfo));
    },
  },
  {
    name: "get-customer",
    description: "Get full customer details including addresses, order count, total spent, tags, and notes.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify customer GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ customer: any }>(GET_CUSTOMER_QUERY, { id: args.id });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      if (!result.data?.customer) return formatErrorResponse("Customer not found");
      return formatSuccess(result.data.customer);
    },
  },
  {
    name: "create-customer",
    description: "Create a new customer. Provide at least an email or phone number.",
    inputSchema: {
      type: "object",
      properties: {
        email: { type: "string", description: "Customer email" },
        firstName: { type: "string", description: "First name" },
        lastName: { type: "string", description: "Last name" },
        phone: { type: "string", description: "Phone number" },
        note: { type: "string", description: "Internal note" },
        tags: { type: "array", items: { type: "string" }, description: "Customer tags" },
      },
    },
    handler: async (client, args) => {
      const input: Record<string, unknown> = {};
      for (const key of ["email", "firstName", "lastName", "phone", "note", "tags"]) {
        if (args[key] !== undefined) input[key] = args[key];
      }
      const result = await client.query<{ customerCreate: any }>(CREATE_CUSTOMER_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.customerCreate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.customerCreate);
    },
  },
  {
    name: "update-customer",
    description: "Update customer information. Provide the customer ID and fields to change.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", description: "Shopify customer GID" },
        email: { type: "string" }, firstName: { type: "string" }, lastName: { type: "string" },
        phone: { type: "string" }, note: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["id"],
    },
    handler: async (client, args) => {
      const { id, ...fields } = args;
      const input = { id, ...fields };
      const result = await client.query<{ customerUpdate: any }>(UPDATE_CUSTOMER_MUTATION, { input });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.customerUpdate.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.customerUpdate);
    },
  },
  {
    name: "delete-customer",
    description: "Permanently delete a customer. This cannot be undone.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Shopify customer GID" } },
      required: ["id"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ customerDelete: any }>(DELETE_CUSTOMER_MUTATION, { input: { id: args.id } });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.customerDelete.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.customerDelete);
    },
  },
  {
    name: "search-customers",
    description: "Search customers by name, email, phone, or other fields. Same as list-customers with a query.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query (e.g. 'john@example.com', 'John Doe')" },
        first: { type: "number", description: "Number of results (1-250, default 50)" },
        after: { type: "string", description: "Pagination cursor" },
      },
      required: ["query"],
    },
    handler: async (client, args) => {
      const pagination = buildPaginationArgs(args as any);
      const result = await client.query<{ customers: any }>(LIST_CUSTOMERS_QUERY, { ...pagination, query: args.query });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const customers = result.data!.customers;
      return formatListResponse(customers.edges.map((e: any) => e.node), formatPageInfo(customers.pageInfo));
    },
  },
  {
    name: "merge-customers",
    description: "Merge two duplicate customer records. Choose which customer to keep (the other is deleted).",
    inputSchema: {
      type: "object",
      properties: {
        customerOneId: { type: "string", description: "First customer GID" },
        customerTwoId: { type: "string", description: "Second customer GID" },
        keepCustomerId: { type: "string", description: "Which customer GID to keep (must be one of the two above)" },
      },
      required: ["customerOneId", "customerTwoId", "keepCustomerId"],
    },
    handler: async (client, args) => {
      const result = await client.query<{ customerMerge: any }>(MERGE_CUSTOMERS_MUTATION, {
        customerOneId: args.customerOneId,
        customerTwoId: args.customerTwoId,
        customerOneStaysId: args.keepCustomerId,
      });
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const userError = formatUserErrors(result.data!.customerMerge.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(result.data!.customerMerge);
    },
  },
  {
    name: "manage-customer-addresses",
    description: "Add, update, or remove a customer address.",
    inputSchema: {
      type: "object",
      properties: {
        customerId: { type: "string", description: "Shopify customer GID" },
        action: { type: "string", enum: ["add", "update", "remove"], description: "Action to perform" },
        addressId: { type: "string", description: "Address ID (required for update/remove)" },
        address: {
          type: "object",
          properties: {
            address1: { type: "string" }, address2: { type: "string" }, city: { type: "string" },
            province: { type: "string" }, country: { type: "string" }, zip: { type: "string" }, phone: { type: "string" },
          },
          description: "Address fields (for add/update)",
        },
      },
      required: ["customerId", "action"],
    },
    handler: async (client, args) => {
      let query: string;
      let variables: Record<string, unknown>;

      if (args.action === "add") {
        query = `mutation customerAddressCreate($customerId: ID!, $address: MailingAddressInput!) {
          customerAddressCreate(customerId: $customerId, address: $address) { customerAddress { id } userErrors { field message } } }`;
        variables = { customerId: args.customerId, address: args.address || {} };
      } else if (args.action === "update") {
        query = `mutation customerAddressUpdate($customerId: ID!, $addressId: ID!, $address: MailingAddressInput!) {
          customerAddressUpdate(customerId: $customerId, addressId: $addressId, address: $address) { customerAddress { id } userErrors { field message } } }`;
        variables = { customerId: args.customerId, addressId: args.addressId, address: args.address || {} };
      } else {
        query = `mutation customerAddressDelete($customerId: ID!, $addressId: ID!) {
          customerAddressDelete(customerId: $customerId, addressId: $addressId) { deletedAddressId userErrors { field message } } }`;
        variables = { customerId: args.customerId, addressId: args.addressId };
      }

      const result = await client.query<any>(query, variables);
      const error = extractGraphQLErrors(result);
      if (error) return formatErrorResponse(error);
      const data = Object.values(result.data!)[0] as any;
      const userError = formatUserErrors(data.userErrors);
      if (userError) return formatErrorResponse(userError);
      return formatSuccess(data);
    },
  },
];

export const customersModule: DomainModule = { tools };
registerDomain(customersModule);
