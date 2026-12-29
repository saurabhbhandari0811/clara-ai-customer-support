# Product case study

## Can a shopper get an accurate answer while the model is slow?

During a Hindi tracking test, the shopper asked about #10482 after viewing #10456. The interface stayed on “Checking store information…” even though the order lookup could answer independently. The exact cause of the provider delay was unconfirmed.

## Decision

Show the store result while a connected model drafts a response. Cap the browser wait for generation at 15 seconds and offer a retry. Label the source so a tester can distinguish a rule-based translation from a generated reply. A later Hindi test passed according to the tester.

This sends a second request to the demo server for the store lookup. Only the generation request calls the model. A production version could stream both stages over one connection.

## Acceptance checks

- A new order number overrides the previous selection.
- On a stalled AI request, the shopper can read the available store result and recover without refreshing.
- Canceling an in-transit order is unavailable. Eligible changes require explicit confirmation.
- A failed provider call never invokes a different provider automatically.

## Evaluation plan

Measure time to first useful answer, the share of provider requests that fall back to rules, and factual accuracy against the order record. Review translations with fluent speakers and grade accuracy separately from tone. No production metrics have been collected.

## Next experiment

Test French and Spanish requests with and without an order number. Record whether the correct policy is retrieved and whether the response preserves the requested language, delivery dates and prices. Use the failures to prioritize multilingual retrieval improvements.
