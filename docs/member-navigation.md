# Storefront and Member

The public site links directly to the existing Retail view, shared cart, payments and support. Member owns authentication, catalogue access, order changes and payment status. The shop never builds a local order or forwards a session. An anonymous redirect to the account page does not establish that a product will be restored after sign-in.

The Next.js server maps legacy shopping URLs to fixed Member destinations. Product links accept the Retail SKU format only. Member resolves the product and checks the current account and store. A URL carries no purchase instruction.

## Working locally

Use Node 22 and npm ci. Supply the original campaign images through SHOP_MEDIA_DIR and the account fonts through SHOP_ACCOUNT_FONTS. The prebuild step checks the media against the manifest and copies the original licensed inputs and repository fonts into the ignored public paths. Run npm run build. For standalone serving, copy public and .next/static to the corresponding paths under .next/standalone and start server.js there with HOSTNAME=127.0.0.1 and PORT=39180.

Run node scripts/check-routes.mjs against that server. MEMBER_MENU may point to a local Member menu for the full SKU comparison. Keep this input outside the repository. Route tests prove navigation only. A complete acceptance test needs an authenticated customer and the active Member services.

## Development branch

Every account link and commerce destination on this branch uses the shared Member preview. A service outage there must remain visible. Never fall back to a production account or catalogue. Route checks cover both account URLs, the storefront, the canonical cart and all supplied Member product IDs. The public Amplify export contains no server bundle, customer data or product listing.

### Product links on the static preview

For the manual Amplify export, run `node scripts/preview-product.mjs <export-directory>` before packing the checked public files. Include the generated retail-entry.html at the archive root. The preview-only rule in scripts/preview-rules.json serves that entry under /shop/<sku>. The normal Next.js server continues to handle the same path directly.

The entry compiles src/member.ts and validates a single Retail SKU without embedding a product list. An optional trailing slash is accepted. Query parameters and fragments are not sent to Member. Invalid product paths show a link back to Retail and cannot initiate purchases. Verify the destination after browser navigation as well as the response status. A successful handoff does not establish that Member rendered the product after authentication.

## Retail on the shop website

Supply SHOP_MEMBER_BROWSE pointing to the existing Member private-web-shell/src/gym-design/shop-browse.ts for the first build. Prebuild checks the approved presentation utility against its digest. The retail catalogue, account state and protected images stay outside the distribution.

The /retail page has a separate static entry state for Member sign-in. Only set NEXT_PUBLIC_MEMBER_RETAIL=same-origin where the existing Member retail read service and corresponding /retail/images/ assets are mounted on the same origin. This setting grants no access. Exercise the 401, 403, 503 and malformed catalogue cases before accepting a deployment. Customer orders and shipping remain disabled until the original service confirms authority.

Forest City supports a planned local Crays delivery option at USD 3.50 per delivery. The current Member contract returns pickup only. A delivery quote must bind a verified local destination, a time window and the final total to the current account and order. The browser cannot infer coverage from a postcode or use a fictional shipping example.

## Locations and local fulfilment

For a release check set SHOP_RETAIL_MENU to the existing Member retail-menu.json and run node scripts/check-stores.mjs. Prebuild also checks the public projection when the input is present. The directory uses only the reviewed store fields in src/locations.json. No personal address, warehouse identifier, variant or stock report is included. Only the matching Forest City store has the local delivery tariff of USD 3.50. Store search and local time do not infer availability, delivery coverage or opening hours.
