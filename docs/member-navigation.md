# Storefront and Member

The public site links directly to the existing Retail view, shared cart, payments and support. Member owns authentication, catalogue access, order changes and payment status. The shop never builds a local order or forwards a session. An anonymous redirect to the account page does not establish that a product will be restored after sign-in.

The Next.js server maps legacy shopping URLs to fixed Member destinations. Product links accept the Retail SKU format only. Member resolves the product and checks the current account and store. A URL carries no purchase instruction.

## Working locally

Use Node 22 and npm ci. Supply the original campaign images through SHOP_MEDIA_DIR and the account fonts through SHOP_ACCOUNT_FONTS. The prebuild step checks the media against the manifest and copies the original licensed inputs and repository fonts into the ignored public paths. Run npm run build. For standalone serving, copy public and .next/static to the corresponding paths under .next/standalone and start server.js there with HOSTNAME=127.0.0.1 and PORT=39180.

Run node scripts/check-routes.mjs against that server. MEMBER_MENU may point to a local Member menu for the full SKU comparison. Keep this input outside the repository. Route tests prove navigation only. A complete acceptance test needs an authenticated customer and the active Member services.
