export const SHOPIFYQL_QUERY = `
  query shopifyqlQuery($query: String!) {
    shopifyqlQuery(query: $query) {
      __typename
      ... on TableResponse {
        tableData {
          columns { name dataType }
          rowData
        }
      }
      parseErrors { code message range { start { line character } end { line character } } }
    }
  }
`;
