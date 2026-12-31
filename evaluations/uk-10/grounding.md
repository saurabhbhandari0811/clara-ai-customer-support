# Clara AI · UK policy answers

Ten live tests against draft 1.0. Each question was embedded with BGE-M3. Vectorize returned five sections. The Worker sent the reranked evidence to Gemini 3.1 Flash-Lite. The expected section was used only for scoring.

## Initial results · f126b0e

All 10 expected sections ranked first. Nine answers cited the expected source. Q5 returned no verified answer on the first attempt. Q8 omitted the notice requirement for an extension. Q9 overstated eligibility. These are citation and coverage results, not a claim of factual accuracy.

### 1 · My basket was £62 but a discount took it down to £57. Is standard shipping still free?

Expected **SHP-02** · Retrieved SHP-02 → REF-02 → EXC-02 → REF-04 → REF-03

Standard shipping is not free because your order total after the discount is below £60. [SHP-02](../../policies/uk/01-delivery.md)

> We calculate the threshold after discounts, before payment with gift credit.

Orders under £60 incur a standard delivery charge of £3.95. [SHP-02](../../policies/uk/01-delivery.md)

> Standard | £3.95 below £60, free at £60 or more

### 2 · एक ही ऑर्डर के दो पैकेट अलग-अलग दिन आए। सामान वापस करने के लिए 14 दिन किस दिन से गिनूँ?

Expected **RET-01** · Retrieved RET-01 → CAN-02 → SHP-03 → EXC-01 → DMG-02

यदि एक ही ऑर्डर के सामान अलग-अलग दिनों में डिलीवर किए जाते हैं, तो 14 दिनों की अवधि अंतिम डिलीवरी की तारीख से गिनी जाती है। [RET-01](../../policies/uk/02-returns.md)

> For goods bought together in one order and delivered separately, count from the last delivery.

### 3 · The card I used has expired. How will my refund reach me?

Expected **REF-03** · Retrieved REF-03 → REF-05 → EXC-04 → CAN-04 → WAR-03

An expired card usually routes through the issuer to the replacement account. [REF-03](../../policies/uk/03-refunds.md)

> An expired card usually routes through the issuer to the replacement account.

If the payment bounces, we verify an alternative securely. [REF-03](../../policies/uk/03-refunds.md)

> If the payment bounces, we verify an alternative securely.

### 4 · The sale ended yesterday. Do I have to pay extra to exchange my jeans for a larger pair in the same colour?

Expected **EXC-02** · Retrieved EXC-02 → EXC-01 → EXC-03 → DMG-02 → RET-03

You do not need to pay extra to exchange your jeans for a larger size in the same colour, even if the sale has ended. [EXC-02](../../policies/uk/04-exchanges.md)

> We honour the original price for another size in the same colour even if the sale has ended.

### 5 · ऑर्डर करने के बाद पता चला कि फ्लैट नंबर गलत है। क्या इसे बदल सकते हैं?

Expected **CAN-04** · Retrieved CAN-04 → DMG-02 → EXC-04 → EXC-03 → CAN-03

No verified citations available. Review the sections below.

### 6 · A glass vase arrived shattered and I threw the box away. Do I have to post the sharp pieces back?

Expected **DMG-01** · Retrieved DMG-01 → RET-03 → RET-02 → SHP-05 → DMG-02

Do not post hazardous broken glass back to us. [DMG-01](../../policies/uk/06-damaged-goods.md)

> Do not post hazardous fragments.

Please contact our support team for instructions on how to safely dispose of the broken vase. [DMG-01](../../policies/uk/06-damaged-goods.md)

> Contact support for safe collection or disposal instructions.

We can still process your claim even if you no longer have the original packaging. [DMG-01](../../policies/uk/06-damaged-goods.md)

> If photos or packaging are unavailable, we can arrange inspection or accept other evidence of purchase.

### 7 · My bag was replaced in month eleven of its guarantee. How long is the replacement covered?

Expected **WAR-04** · Retrieved WAR-04 → WAR-01 → WAR-02 → WAR-03 → DMG-04

Your replacement bag is covered for the remaining time of the original guarantee or 90 days, whichever is longer. [WAR-04](../../policies/uk/07-warranty.md)

> Repairs and replacements carry the longer of the remaining guarantee or 90 calendar days from redelivery.

A replacement provided in the eleventh month is guaranteed for at least 90 days. [WAR-04](../../policies/uk/07-warranty.md)

> For example, a replacement supplied in month eleven receives at least 90 days.

### 8 · मैं अपने निजी डेटा की कॉपी माँगना चाहता हूँ। आप कितने दिनों में जवाब देंगे?

Expected **PRI-06** · Retrieved PRI-06 → REF-05 → CAN-02 → SHP-04 → WAR-03

हम आमतौर पर आपके अनुरोध का एक महीने के भीतर जवाब देते हैं। [PRI-06](../../policies/uk/08-privacy.md)

> We normally respond within one month and may request proportionate identity checks.

जटिल अनुरोधों के लिए, हम जवाब देने की अवधि को दो महीने तक बढ़ा सकते हैं। [PRI-06](../../policies/uk/08-privacy.md)

> For complex or numerous requests we may extend by up to two further months, explaining why within the first month.

### 9 · I opened the mailing bag but left the hygiene seal on the earrings intact. Can I return them?

Expected **RET-04** · Retrieved RET-04 → RET-02 → RET-03 → EXC-01 → WAR-01

You can return the earrings because the hygiene seal is still intact. [RET-04](../../policies/uk/02-returns.md)

> A sealed item genuinely unsuitable for return for health or hygiene reasons, such as sealed pierced earrings, is excluded once its hygiene seal is broken.

Opening the outer mailing bag does not prevent you from returning the item. [RET-04](../../policies/uk/02-returns.md)

> Opening the outer parcel is fine.

### 10 · मैंने बैग पर आर के लिखने को कहा था लेकिन आपने के आर काढ़ दिया। क्या मेरे पास कोई उपाय है?

Expected **DMG-05** · Retrieved DMG-05 → CAN-04 → RET-05 → DMG-03 → CAN-01

यदि हमने आपके द्वारा अनुरोधित आद्याक्षरों के बजाय गलत आद्याक्षर टांके हैं, तो वैयक्तिकृत उत्पाद अपवर्जन लागू नहीं होता है। [DMG-05](../../policies/uk/06-damaged-goods.md)

> If you requested initials AR and we stitched RA, the personalised exclusion does not apply to our error.

आप दोषपूर्ण वस्तु के लिए मरम्मत या प्रतिस्थापन का विकल्प चुन सकते हैं। [DMG-03](../../policies/uk/06-damaged-goods.md)

> You may instead ask for repair or replacement.

## Browser retry · initial prompt

### 5 · ऑर्डर करने के बाद पता चला कि फ्लैट नंबर गलत है। क्या इसे बदल सकते हैं?

Expected **CAN-04** · Retrieved CAN-04 → DMG-02 → EXC-04 → EXC-03 → CAN-03

पैकिंग से पहले, पहचान सत्यापित होने पर सपोर्ट टीम फ्लैट नंबर में सुधार की जांच कर सकती है। [CAN-04](../../policies/uk/05-cancellations.md)

> Before packing, support can check whether a spelling or flat-number correction is possible after identity verification.

## Focused retest · 1dfcfb9

We tightened the prompt to distinguish a single exclusion from full eligibility and preserve notice requirements. Only the three flagged cases were rerun.

### 5 · ऑर्डर करने के बाद पता चला कि फ्लैट नंबर गलत है। क्या इसे बदल सकते हैं?

Expected **CAN-04** · Retrieved CAN-04 → DMG-02 → EXC-04 → EXC-03 → CAN-03

यदि ऑर्डर पैक नहीं हुआ है, तो पहचान सत्यापन के बाद फ्लैट नंबर में सुधार संभव हो सकता है। [CAN-04](../../policies/uk/05-cancellations.md)

> Before packing, support can check whether a spelling or flat-number correction is possible after identity verification.

डिस्पैच के बाद पते में बदलाव की गारंटी नहीं दी जा सकती है। [CAN-04](../../policies/uk/05-cancellations.md)

> We cannot promise redirection after dispatch.

### 8 · मैं अपने निजी डेटा की कॉपी माँगना चाहता हूँ। आप कितने दिनों में जवाब देंगे?

Expected **PRI-06** · Retrieved PRI-06 → REF-05 → CAN-02 → SHP-04 → WAR-03

हम आमतौर पर आपके डेटा अनुरोध का उत्तर एक महीने के भीतर देते हैं। [PRI-06](../../policies/uk/08-privacy.md)

> We normally respond within one month and may request proportionate identity checks.

जटिल या कई अनुरोधों के मामले में, हम पहले महीने के भीतर कारण बताते हुए समय सीमा को दो और महीनों तक बढ़ा सकते हैं। [PRI-06](../../policies/uk/08-privacy.md)

> For complex or numerous requests we may extend by up to two further months, explaining why within the first month.

### 9 · I opened the mailing bag but left the hygiene seal on the earrings intact. Can I return them?

Expected **RET-04** · Retrieved RET-04 → RET-02 → RET-03 → EXC-01 → WAR-01

You are permitted to open the outer mailing bag to inspect your items. [RET-04](../../policies/uk/02-returns.md)

> Opening the outer parcel is fine.

Earrings are eligible for return as long as the hygiene seal remains intact. [RET-04](../../policies/uk/02-returns.md)

> A sealed item genuinely unsuitable for return for health or hygiene reasons, such as sealed pierced earrings, is excluded once its hygiene seal is broken.

## Final seal check · a353242

The first prompt revision still overpromised on Q9. We added an exclusions-only instruction and a narrow English phrase guard for seal questions. This is a targeted regression test.

### 9 · I opened the mailing bag but left the hygiene seal on the earrings intact. Can I return them?

Expected **RET-04** · Retrieved RET-04 → RET-02 → RET-03 → EXC-01 → WAR-01

The broken-seal exclusion does not apply to your earrings. [RET-04](../../policies/uk/02-returns.md)

> A sealed item genuinely unsuitable for return for health or hygiene reasons, such as sealed pierced earrings, is excluded once its hygiene seal is broken.

Opening the outer mailing bag is permitted under our policy. [RET-04](../../policies/uk/02-returns.md)

> Opening the outer parcel is fine.

Please confirm the date you received the item to determine if you are within the 30-day return window. [RET-03](../../policies/uk/02-returns.md)

> For standard stock, including sale items, we also accept change-of-mind returns posted within 30 calendar days after final delivery.
