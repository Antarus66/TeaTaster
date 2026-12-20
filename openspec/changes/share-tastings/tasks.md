# Tasks

## 1. Link service

- [x] 1.1 Create a unique one-to-one token record and owner-only issuance endpoint. Verify repeat and concurrent requests return one permanent link.
- [x] 1.2 Implement the public read serializer, cache policy and token redaction. Test allowed fields, denied writes, unknown tokens and absence of owner or private IDs.

## 2. Public viewing

- [ ] 2.1 Add explicit sharing disclosure and copy action. Verify the owner can retrieve the same URL after reopening the session.
- [ ] 2.2 Render the public result with the historical wheel and filters. Test an anonymous browser against an edited catalog and verify no account controls or private data in the result.
- [ ] 2.3 Exercise trash, restore and permanent deletion from an owner browser. Reopen the link in a separate guest browser after each transition and verify availability.
