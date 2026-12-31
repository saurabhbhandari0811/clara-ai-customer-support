# Returns policy · Chunk walkthrough

[View the source](../policies/uk/02-returns.md) · [Inspect all JSON records](returns.json) · [See the splitter](chunk_returns.py)

Each numbered heading starts a chunk. Its paragraphs stay together. The title and release information travel with every record. Word counts cover the body only. References are explicit mentions in the text.

## RET-01 · Online cancellation rights

[Source lines 5–9](../policies/uk/02-returns.md#L5-L9) · 109 words

> For eligible online goods, tell us you wish to cancel at any time from purchase through 14 calendar days after receipt. No reason is required. For goods bought together in one order and delivered separately, count from the last delivery. Send the goods back within a further 14 calendar days after giving notice. Keep proof of posting.
> 
> For example, if the last parcel arrives on 3 June, give notice by 17 June. If you notify us on 17 June, post by 1 July. A parcel reaching us later still qualifies if posted on time. If cancellation information was missing, ask for a review because a longer period can apply.

~~~json
{
  "id": "alder-row-uk-RET-01-v1.0",
  "metadata": {
    "section_id": "RET-01",
    "section_title": "Online cancellation rights",
    "position": 1,
    "document": "Returns and changes of mind",
    "retailer": "Alder & Row Studio",
    "market": "UK online shop",
    "status": "Draft",
    "version": "1.0",
    "type": "Fictional policy",
    "language": "en-GB",
    "source": "policies/uk/02-returns.md",
    "start_line": 5,
    "end_line": 9,
    "word_count": 109,
    "references": []
  }
}
~~~

## RET-02 · Trying things on

[Source lines 11–13](../policies/uk/02-returns.md#L11-L13) · 51 words

> You may inspect goods as you would in a shop. Trying a coat indoors is fine. Wearing it to an event goes further. We may deduct proven loss in value from excessive handling where legally permitted. A missing swing tag or opened delivery box alone does not automatically defeat cancellation rights.

~~~json
{
  "id": "alder-row-uk-RET-02-v1.0",
  "metadata": {
    "section_id": "RET-02",
    "section_title": "Trying things on",
    "position": 2,
    "document": "Returns and changes of mind",
    "retailer": "Alder & Row Studio",
    "market": "UK online shop",
    "status": "Draft",
    "version": "1.0",
    "type": "Fictional policy",
    "language": "en-GB",
    "source": "policies/uk/02-returns.md",
    "start_line": 11,
    "end_line": 13,
    "word_count": 51,
    "references": []
  }
}
~~~

## RET-03 · Our extended 30-day offer

[Source lines 15–19](../policies/uk/02-returns.md#L15-L19) · 87 words

> For standard stock, including sale items, we also accept change-of-mind returns posted within 30 calendar days after final delivery. During this voluntary extension, items must be unworn apart from indoor fitting, unwashed, complete and with original tags attached. Shoes need their undamaged shoe box. Put the box inside a mailing bag.
> 
> A dress first reported on day 24 with tags removed falls outside this offer. A broken zip requires a fault assessment under DMG-03 even after day 30. A timely RET-01 cancellation keeps its own posting deadline.

~~~json
{
  "id": "alder-row-uk-RET-03-v1.0",
  "metadata": {
    "section_id": "RET-03",
    "section_title": "Our extended 30-day offer",
    "position": 3,
    "document": "Returns and changes of mind",
    "retailer": "Alder & Row Studio",
    "market": "UK online shop",
    "status": "Draft",
    "version": "1.0",
    "type": "Fictional policy",
    "language": "en-GB",
    "source": "policies/uk/02-returns.md",
    "start_line": 15,
    "end_line": 19,
    "word_count": 87,
    "references": [
      "DMG-03",
      "RET-01"
    ]
  }
}
~~~

## RET-04 · Exceptions

[Source lines 21–25](../policies/uk/02-returns.md#L21-L25) · 81 words

> We exclude clearly personalised goods such as embroidered initials and goods made to individual measurements from change-of-mind returns. Selecting a standard colour or size does not make a garment bespoke. A sealed item genuinely unsuitable for return for health or hygiene reasons, such as sealed pierced earrings, is excluded once its hygiene seal is broken. Opening the outer parcel is fine.
> 
> These exclusions never remove remedies for defects, wrong items or inaccurate descriptions. For a monogram we stitched incorrectly, see DMG-05.

~~~json
{
  "id": "alder-row-uk-RET-04-v1.0",
  "metadata": {
    "section_id": "RET-04",
    "section_title": "Exceptions",
    "position": 4,
    "document": "Returns and changes of mind",
    "retailer": "Alder & Row Studio",
    "market": "UK online shop",
    "status": "Draft",
    "version": "1.0",
    "type": "Fictional policy",
    "language": "en-GB",
    "source": "policies/uk/02-returns.md",
    "start_line": 21,
    "end_line": 25,
    "word_count": 81,
    "references": [
      "DMG-05"
    ]
  }
}
~~~

## RET-05 · Sending items back

[Source lines 27–29](../policies/uk/02-returns.md#L27-L29) · 75 words

> Use the returns page or email support for a free tracked UK label or QR code. Include the order reference and the items being returned. A clear cancellation email counts even if the portal fails. Use one label per parcel and request another for a separate box. If you choose your own carrier for a change of mind, you pay its charge. For faulty goods we cover reasonable return costs. See REF-01 for payment timing.

~~~json
{
  "id": "alder-row-uk-RET-05-v1.0",
  "metadata": {
    "section_id": "RET-05",
    "section_title": "Sending items back",
    "position": 5,
    "document": "Returns and changes of mind",
    "retailer": "Alder & Row Studio",
    "market": "UK online shop",
    "status": "Draft",
    "version": "1.0",
    "type": "Fictional policy",
    "language": "en-GB",
    "source": "policies/uk/02-returns.md",
    "start_line": 27,
    "end_line": 29,
    "word_count": 75,
    "references": [
      "REF-01"
    ]
  }
}
~~~
