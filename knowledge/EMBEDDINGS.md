# Returns · From text to vectors

Cloudflare Workers AI · @cf/baai/bge-m3 · 5 × 1,024 coordinates

Only the exact body of each chunk was embedded. Section IDs, headings and metadata were kept alongside it. [View all 5,120 numbers](returns-vectors.json).
![All five vectors, coloured by sign and magnitude](coordinates.svg)

[Read the batch function](return-batch.mjs) · Run inside a Worker with an AI binding named AI. The snapshot below is for the fictional UK shop draft only.


## Similarity between sections

Cosine similarity compares the directions of the full vectors. Higher scores indicate closer alignment in this model. They are not probabilities.

| Section | RET-01 | RET-02 | RET-03 | RET-04 | RET-05 |
|---|---|---|---|---|---|
| RET-01 | 1.0000 | 0.6075 | 0.7056 | 0.5279 | 0.7119 |
| RET-02 | 0.6075 | 1.0000 | 0.6389 | 0.6164 | 0.6034 |
| RET-03 | 0.7056 | 0.6389 | 1.0000 | 0.6612 | 0.6049 |
| RET-04 | 0.5279 | 0.6164 | 0.6612 | 1.0000 | 0.5612 |
| RET-05 | 0.7119 | 0.6034 | 0.6049 | 0.5612 | 1.0000 |

## RET-01 · Online cancellation rights

For eligible online goods, tell us you wish to cancel at any time from purchase through 14 calendar days after receipt. No reason is required. For goods bought together in one order and delivered separately, count from the last delivery. Send the goods back within a further 14 calendar days after giving notice. Keep proof of posting.

For example, if the last parcel arrives on 3 June, give notice by 17 June. If you notify us on 17 June, post by 1 July. A parcel reaching us later still qualifies if posted on time. If cancellation information was missing, ask for a review because a longer period can apply.

First 12 of 1,024 coordinates

~~~json
[-0.049346923828125, 0.0250701904296875, 0.0291900634765625, 0.03643798828125, -0.0141754150390625, -0.04852294921875, -0.0216522216796875, -0.015716552734375, -0.02008056640625, 0.031005859375, 0.038238525390625, 0.0443115234375]
~~~

## RET-02 · Trying things on

You may inspect goods as you would in a shop. Trying a coat indoors is fine. Wearing it to an event goes further. We may deduct proven loss in value from excessive handling where legally permitted. A missing swing tag or opened delivery box alone does not automatically defeat cancellation rights.

First 12 of 1,024 coordinates

~~~json
[-0.03863525390625, -0.0017833709716796875, 0.0007081031799316406, 0.06036376953125, 0.01202392578125, -0.04888916015625, -0.004543304443359375, 0.0153656005859375, -0.0234222412109375, 0.045166015625, 0.00887298583984375, 0.012481689453125]
~~~

## RET-03 · Our extended 30-day offer

For standard stock, including sale items, we also accept change-of-mind returns posted within 30 calendar days after final delivery. During this voluntary extension, items must be unworn apart from indoor fitting, unwashed, complete and with original tags attached. Shoes need their undamaged shoe box. Put the box inside a mailing bag.

A dress first reported on day 24 with tags removed falls outside this offer. A broken zip requires a fault assessment under DMG-03 even after day 30. A timely RET-01 cancellation keeps its own posting deadline.

First 12 of 1,024 coordinates

~~~json
[-0.0703125, -0.02777099609375, 0.002063751220703125, 0.062164306640625, -0.01120758056640625, -0.04058837890625, -0.0256500244140625, 0.00656890869140625, -0.018463134765625, -0.007572174072265625, -0.003452301025390625, 0.024566650390625]
~~~

## RET-04 · Exceptions

We exclude clearly personalised goods such as embroidered initials and goods made to individual measurements from change-of-mind returns. Selecting a standard colour or size does not make a garment bespoke. A sealed item genuinely unsuitable for return for health or hygiene reasons, such as sealed pierced earrings, is excluded once its hygiene seal is broken. Opening the outer parcel is fine.

These exclusions never remove remedies for defects, wrong items or inaccurate descriptions. For a monogram we stitched incorrectly, see DMG-05.

First 12 of 1,024 coordinates

~~~json
[-0.014251708984375, -0.00707244873046875, -0.036865234375, 0.0125579833984375, -0.023712158203125, -0.07513427734375, -0.00745391845703125, -0.00984954833984375, -0.03948974609375, -0.004962921142578125, -0.0007457733154296875, 0.0288543701171875]
~~~

## RET-05 · Sending items back

Use the returns page or email support for a free tracked UK label or QR code. Include the order reference and the items being returned. A clear cancellation email counts even if the portal fails. Use one label per parcel and request another for a separate box. If you choose your own carrier for a change of mind, you pay its charge. For faulty goods we cover reasonable return costs. See REF-01 for payment timing.

First 12 of 1,024 coordinates

~~~json
[-0.07708740234375, 0.007488250732421875, 0.01012420654296875, 0.01346588134765625, 0.00832366943359375, -0.03533935546875, 0.0195465087890625, -0.010040283203125, -0.038055419921875, 0.0196685791015625, 0.00038051605224609375, 0.031341552734375]
~~~
