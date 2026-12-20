# QuoteDelta

A GenHacks Open-track prototype by Mudher Ahmad. It compares a quote and a final repair invoice by line, and only matches an approval if the approved line ID, unit price and quantity match the final line. It uses synthetic data and does not infer fraud, read documents, or connect to a real workshop.

Open index.html in Edge or Chrome. Choose any of the three example invoices. Run `node --test test.mjs` to test the reconciliation logic. To regenerate the offline HTML after core changes, run `node build.mjs`.

Next validation: ask an independent customer to identify an unexpected charge and distinguish an unapproved change from an approved extra. No pilot results claimed. AI coding assistance used.


Version 2: Edit the three source documents directly in the offline demo. Approvals represent total quantities at the recorded unit price; separate records are not cumulative. A combined quantity/price change without an exact matching approval may need itemized clarification; it is not guessed or counted as a zero balance. Current preview has no persistence or imports. Run node --test test.mjs entry.test.mjs.

V2.1: Mobile summary and temporary editing notice. Optional reference text is shown only on exact or qualifying partial approval evidence; it does not affect the amount. Reference text is user-provided, not verified.

[Try the public demo](https://mudherahmad.github.io/quotedelta/).
