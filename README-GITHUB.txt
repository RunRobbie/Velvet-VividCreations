Velvet & Vivid Creations | Redesign preview

Open index.html with JavaScript enabled or run python3 -m http.server 8000 from this folder and visit http://localhost:8000/. No installation or build required for direct opening. Python 3 is optional for local serving. Keep the font licenses with the assets. The room and color studies are illustrative.

Square setup before launch
1. In Square Appointments, confirm the correct location, stylist, public services, appointment lengths, prices, availability, lead time, deposits, cancellation rules and notification settings. Enable online booking for the intended services.
2. Copy the public hosted booking URL into salon.booking in config.js. Optional service-specific hosted URLs go in salon.services.velvet, vivid, style and consultation. Empty entries use the general booking link. No API keys or IDs are needed.
3. Enable eGift Cards in the same Square account. Verify branding, amounts, terms, delivery and redemption. Copy the public order URL into salon.gifts. Use only verified HTTPS destinations. If Square issues a different host, verify ownership and update the exact hosts list in square() before testing. Never enter credentials in these files.
4. Confirm each link in a signed-out browser on mobile and desktop. Check business, service and location before leaving without submitting an order or booking. Square handles all transactions. Leave Afterpay unadvertised pending eligibility.
5. Set salon.email only after confirming a public contact. Approve the sample guides in salon.guides and replace illustrative studies only with authorized pairs. Confirm policies, final domain and address before publication. This preview is noindex. At launch prepare crawlable route URLs, production canonicals, sitemap, robots rules and verified business markup before enabling indexing.

Rollback
On luxury-redesign only, git revert the redesign commit, review the diff against e5c1e0f40094cedd8cd497328360234d3c333306 and push the revert to origin luxury-redesign after rechecking deployment triggers. Preserve unrelated newer work. Never force push.
