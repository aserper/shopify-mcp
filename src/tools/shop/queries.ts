export const SHOP_INFO_QUERY = `
  query {
    shop {
      name email myshopifyDomain
      plan { displayName }
      primaryDomain { url }
      contactEmail
      billingAddress { city province country }
      timezoneAbbreviation currencyCode weightUnit
    }
  }
`;

export const SHOP_POLICIES_QUERY = `
  query { shop { shopPolicies { type title body url } } }
`;

export const PAYMENT_SETTINGS_QUERY = `
  query { shop { paymentSettings { supportedDigitalWallets acceptedCardBrands } } }
`;

export const CURRENCIES_QUERY = `
  query { shop { currencySettings(first: 50) { edges { node { currencyCode currencyName enabled rateUpdatedAt } } } } }
`;
