"""Build a private editorial plan from the original chat attachment order.

No upload bytes were exposed to this executor. References remain deliberately
unbound until originals arrive; this does not create substitute artwork.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BATCHES = [
"""ابدأ ديسمبر على مزاجك / black hoodie and calendar / winter 20% offer
أساسيات الشتاء بسعر أحسن / three winter tops / 20% offer
هدية على ذوقك وسعر على مزاجك / white quarter-zip gift / winter 20%
لسه في الصيف فرصة / white polo in sunlit architecture / summer 40%
الصيف خلص بس اختياراتك لسه / burgundy polo / summer 40%
Invest in your everyday / white quarter-zip model and detail crops / winter 20%
Good style. In the details / cream shirt and torn-paper details / summer 40%
فكّر في طقم كامل / floating shirt, polo and black trousers / 40% offer
Build your winter look / coat, quarter-zip and trouser outfit / winter 20%
Meet your missing piece / shirt, polo and trousers / summer 40%
Summer priced differently / cream-shirt model / summer 40%
Same style. Better price / three winter tops / winter 20%
The season shift starts here / web-shooting hand teaser
It's time to own your vibe / thread-drawn Novencci wordmark
Something is coming / thread-drawn OFFSET teaser
Every thread leads here / navy contrast polo caught in threads
Pick your favorite top / This or That typographic story
Burgundy / four styled looks crossing a wordmark / One color, countless ways
OFFGRID SS26 / burgundy collection title teaser""",
"""Something extraordinary is coming / dark burgundy teaser
OFFGRID SS26 / the new collection has landed / ten-look contact sheet
OFFGRID SS26 premium tees / curved three-model layout
القطعة الأكثر مبيعًا / black trousers / buy two, third free
Lightweight luxury / white and black linen outfits
Slate gray / teal / relaxed trousers colour comparison
The White Edit / buy two get one / WHITEB2G1
Black Friday وصلت بدري / white short-sleeve outfit / WHITEB2G1
Winter prices end soon / silver coat, navy hoodie and burgundy quarter-zip
Choose well. Wear longer / navy hoodie and burgundy quarter-zip / 30% off
One right piece goes further / burgundy quarter-zip model / 30% off
Mobile shopping basket / discounted winter products
Winter essentials / three models / 30% off
Shop winter gifts / boxed burgundy quarter-zip
Silver NVC coat / 1,399 instead of 1,999 / 30% off
Winter essentials / floating black coat, burgundy quarter-zip and navy hoodie / 30%
Winter prices end soon / black coat and two framed winter tops
One right piece goes further / folded burgundy quarter-zip by a sunlit window / 30%
Black NVC coat / 1,399 instead of 1,999 / 30% off
Sympl x Novencci / road-marking flat lay / NVC20""",
"""Tiered offers / single burgundy-tee model in wide cream trousers / NV20, NV25, NV30
Tiered offers / four contrast-polo models / NV20, NV25, NV30
Sympl x Novencci / two burgundy looks / NVC20 story
More ways to pay / Valu and Souhoola / glass-card partnership story
New partnership / Confirm It / two glass cards
Mannequin offer overview / NV10, NV15, NV20, NV25, NV30
Back to Style / trouser collage / up to 20% off on pants
OFFSET Back to Style / streetwear model with offer coupons
New contrast polo / burgundy polo on a hanger
Back to work / four basic polo colours in a recessed display
Wide leg chino / model outlined with Built to own the streets typography
OFFSET / the collar that changes everything / black contrast polo / from EGP 1,100
OFFSET wide leg chino / grey trousers / The fit that changes the whole look
OFFSET wide leg chino / brown trousers / The fit that changes the whole look
OFFSET / It's all in the detail / three close-up contrast polos
OFFSET / Four collars. One standard / four contrast-polo models
OFFSET / 4 colors, one tee / four folded contrast T-shirts
OFFSET / Four colors. One tee / burgundy contrast-tee studio model / from EGP 700
OFFSET / Four colors. One tee / burgundy contrast-tee glasses variant / from EGP 700
OFFSET / Wear it now. Pay your way / Sympl, Aman and Mylo / two-model story""",
"""OFFSET / Wear it now. Pay your way / Sympl, Aman and Mylo / two-model story
It's all in the detail / four contrast-tee models photographed from above
OFFSET x Sympl / two models on burgundy plinths / NVC20
OFFSET / thread-wrapped navy contrast polo / Every thread leads here
Wide leg chino / oversized brown-trouser framing with a smaller complete outfit
OFFSET / Basic versus Contrast / two polos on opposing plinths
OFFSET / The fit has shifted / regular or wide, basic or contrast
The colour your wardrobe's been missing / four teal trouser silhouettes
Premium teal pieces / four-model lineup / limited-time 15% off
Premium teal pieces / four trouser cuts on a rail with cut-out product cards / 15% off
Five colors. One essential / five floating basic T-shirts / only 600 EGP
Restocked Army Cargo / folded green and grey camouflage trousers
Boxed for comfort. Made to stand out / burgundy tee at a waterfront
One tee. Three ways / burgundy boxy tee, mannequin and three outfits
Five colors. One essential / five models on a city balcony / only 600 EGP
Made for sunny days and sea breeze / white linen outfit on a boat / 15% off
Summer dressing simplified / white linen outfit on a waterfront
Premium linen fabric / close-up weave and pocket / 748 EGP
Save 20% when you pay with Sympl / ticket-shaped NVC20 and five models
Restocked Army Cargo / two worn camouflage colours / Built different. Made to move""",
"""OFFGRID SS26 Elevated Essentials / burgundy matching set / artwork states 72 items sold in 3 days
One grab. Full outfit / burgundy matching set / only 1,200 EGP
It's game night / green number-11 jersey / Egypt football crowd
It's game night / black number-11 jersey / Egypt football crowd
Two shades. One summer mood / white and black short-sleeve linen sets
Running out fast / burgundy matching set / 10% off second item
It's game night / three number-11 jerseys on a goal / limited-time 30% off
Unleash your imagination / black and white graphic tees with cracked mirror
It's game night / white number-11 jersey / Egypt football crowd
Short sleeve shirts / four colours in a four-model editorial grid""",
"""Pick your favorite top / Choose your vibe / two white graphic tees
Pick your favorite top / Choose your fit / two black tee silhouettes
Pick your favorite top / Choose your style / long and short burgundy shirts
White Season / Fresh fits. No extra noise / white pieces on sunlit stone steps
Set Short / white T-shirt and shorts on sunlit stone steps
Long sleeve shirt / white shirt on a sunlit terrace
Short sleeve shirt / white shirt and palm shadows
Linen set / white long-sleeve linen outfit on stone steps
OFFGRID SS26 / oversized bottoms on an open notebook
Oversized bottoms / grey trousers in an industrial editorial scene""",
"""Oversized bottoms / grey and black folded trousers with colour cards
Triple Zero Offer / three months to pay / Novencci x Aman
100% linen / Natural by nature / black and white long-sleeve outfits in a street
Four folded textured shirts / white, black, burgundy and cream on stone and acrylic plinths
Burgundy long-sleeve shirt / night-street editorial photograph
100% linen / Natural by nature / black and white short-sleeve sets in a studio
OFFGRID SS26 / long sleeve burgundy / feature icons and shop-now treatment
Designed for the moments between / burgundy long-sleeve shirt street editorial
OFFGRID SS26 / long sleeve shirts / four colours on a rail""",
"""Cream boxy T-shirt / complete flat lay on burgundy fabric with tape frame
Burgundy boxy T-shirt / complete flat lay with white tape
White boxy T-shirt / complete flat lay with alignment tape
Grey boxy T-shirt / complete flat lay with white tape
Black boxy T-shirt / complete flat lay with white tape
OFFGRID SS26 / three folded boxy T-shirts with printed colour references
OFFGRID SS26 boxy T-shirts / burgundy tee on a line-drawn model
Cream and burgundy matching sets / stone-plinth flat lay with accessories
OFFGRID SS26 collection now live / three-panel model story
OFFGRID SS26 matching sets / Limited SS26 release / four folded sets""",
"""OFFGRID SS26 matching sets / cream and grey models / Ultimate summer uniform
OFFGRID SS26 balloon pants / folded black and grey trousers / Room to breathe
OFFGRID SS26 summer shirt / burgundy-shirt model beside a multi-colour rail
OFFGRID SS26 collection now live / nine-panel model story
OFFGRID SS26 new collection has landed / outdoor clothing rail
Eid Mubarak / Celebrating elegance and joy / seated white-outfit model with crescent
Eid Mubarak / standing white-outfit model in an arch
Something extraordinary is coming / message card viewed from inside a paper bag
New wide fit pants / teal and salt-grey variants / diagonal New ribbons
Eid Mubarak / white tee, black shorts and pink cap
Wide Fit Season / teal and salt-grey trousers / 15% off""",
]

def refs(batch, positions):
    return [f'B{batch:02d}-{i:02d}' for i in positions]

def campaign(slug, title, arabic, description, groups, subsections=None):
    return dict(id=slug, title=title, titleAr=arabic, description=description,
                sourceIds=[s for b, positions in groups for s in refs(b, positions)],
                layout='grid', subgroups=subsections or [])

CHAPTERS = [
campaign('winter-20', 'Winter Edit / December Offers', 'الشتاء وبداية ديسمبر — خصم 20٪',
 'Winter essentials presented through product displays, gift cues, complete outfits and detail-led layouts. Keep the Arabic and English creative variations together.', [(1,[1,2,3,6,9,12])]),
campaign('summer-40', 'Summer Collection / Sale', 'تشكيلة الصيف — خصم 40٪',
 'A connected set of Arabic and English summer sale creatives: polos, shirts, coordinated outfits and close-up garment details.', [(1,[4,5,7,8,10,11])]),
campaign('winter-30', 'Winter Essentials / Sale & Gifts', 'عروض الشتاء والهدايا — خصم 30٪',
 'Winter sale artwork ranging from individual coats and quarter-zips to full looks, gift packaging and a mobile basket. Retain alternate colourways and compositions.', [(2,list(range(9,20)))]),
campaign('offset-teasers', 'OFFSET / Every Thread Leads Here', 'OFFSET — التشويق وفكرة الخيوط',
 'A thread motif connects the season-shift teaser, wordmark reveal, OFFSET title and navy contrast-polo reveal. These pieces form one visual sequence.', [(1,[13,14,15,16]),(4,[4])]),
campaign('offset-collection', 'OFFSET / The Detail, The Fit, The Style', 'OFFSET — إطلاق المجموعة وتفاصيلها',
 'Contrast collars, colour variations and wide-leg chinos build the collection story. Keep product families together, followed by Back to Style offers and the Back to Work polo display.',
 [(3,[9,12,15,16,17,18,19,11,13,14]),(4,[2,5,6,7]),(3,[7,8,10])], ['Contrast polos and tees','Wide-leg chinos','Back to Style / Back to Work']),
campaign('offgrid-launch', 'OFFGRID SS26 / The Collection Arrives', 'OFFGRID SS26 — التشويق وإطلاق المجموعة',
 'Move from coming-soon concepts to launch announcements and collection overviews. Different layouts and placements stay in the same campaign.', [(1,[19]),(2,[1]),(9,[8]),(2,[2,3]),(8,[9]),(9,[4,5])]),
campaign('offgrid-essentials', 'OFFGRID / Everyday Essentials', 'OFFGRID — التيشيرتات والأطقم والبناطيل',
 'Product-led artwork across boxy T-shirts, matching sets and relaxed trousers. Preserve all original colourways and the sketch treatment; group the matching-set offer variations with their product story.',
 [(8,list(range(1,8))),(6,[9,10]),(7,[1]),(2,[6]),(9,[2]),(8,[8,10]),(9,[1]),(5,[1,2,6]),(2,[5]),(9,[3])], ['Boxy T-shirts / colour studies','Matching sets','Relaxed fits / linen feature / summer shirts']),
campaign('styling-editorial', 'Styling / Editorial & Organic Concepts', 'التنسيق والصور التحريرية والمحتوى التفاعلي',
 'Editorial garment scenes, long-sleeve shirt stories and styling comparisons sit alongside graphic-tee and short-sleeve shirt concepts. Preserve the difference between plain imagery and designed social layouts.',
 [(7,[4,5,7,8,9]),(1,[17,18]),(5,[8,10]),(6,[1,2,3])]),
campaign('summer-stories', 'Summer / Colours, Basics & Cargo', 'الصيف — ألوان وأساسيّات وكارجو',
 'Three smaller product stories: teal trouser silhouettes and offers, basic T-shirt colours and outfit ideas, and the Army Cargo restock. Each family remains a subgroup within this chapter.',
 [(4,[8,9,10]),(9,[9,11]),(4,[11,13,14,15,12,20])], ['Teal / wide fit','Five colours / everyday basics','Army Cargo / restock']),
campaign('linen-white', 'Linen / White Season', 'الكتان وWhite Season',
 'Sunlit stone, waterfront settings and fabric close-ups connect the white wardrobe and linen stories. Keep white-shirt and full-outfit treatments together without claiming every white garment is linen.',
 [(6,[4,5,6,7,8]),(4,[16,17,18]),(5,[5]),(7,[3,6])]),
campaign('white-edit', 'The White Edit / Buy Two, Get One', 'The White Edit — عروض القطعة المجانية',
 'The white-outfit offer and early Black Friday adaptation share a buy-two-get-one message. Include the best-selling-trouser execution while keeping the original offer text intact.', [(2,[7,8,4])]),
campaign('game-night', 'Game Night / Jerseys & Matchday', 'Game Night — الجيرسي وأجواء الماتش',
 'A complete matchday set: green, black and white number-11 jerseys in an Egypt-supporter setting, plus a three-colour product offer. Presented as supplied campaign artwork, without implying team affiliation.', [(5,[3,4,9,7])]),
campaign('offers-partners', 'Offers / Payment & Partnership Stories', 'الأوفرز وشراكات الدفع',
 'Keep tiered-basket promotions distinct from partner announcements and payment offers. Preserve each supplied code and its artwork; do not merge different payment terms into one offer.',
 [(3,[1,2,6]),(2,[20]),(3,[3]),(4,[3,19]),(3,[20,4,5]),(7,[2])], ['Basket tiers / NV10 to NV30','Sympl / NVC20','Payment partners / Valu, Souhoola, Confirm It, Aman, Mylo']),
campaign('eid', 'Eid / Elegance & Joy', 'العيد — التهاني والستايل',
 'Three seasonal greetings connect white outfits, warm burgundy backgrounds, a crescent and an architectural arch. Keep them together as occasion-led brand communication.', [(9,[6,7,10])]),
]

EXPECTED = [19,20,20,20,10,10,9,10,11]
assert [len(b.splitlines()) for b in BATCHES] == EXPECTED
sources=[]
for batch, block in enumerate(BATCHES,1):
    for position, caption in enumerate(block.splitlines(),1):
        source_id=f'B{batch:02d}-{position:02d}'
        sources.append(dict(id=source_id, receivedOrder=len(sources)+1, batch=batch,
                            position=position, caption=caption, originalPath=None,
                            sha256=None, dimensions=None, formatStatus='awaiting-original-dimensions',
                            duplicateOf='B03-20' if source_id=='B04-01' else None,
                            duplicateStatus='visual-match-awaiting-file-comparison' if source_id=='B04-01' else None))
source_by_id={s['id']:s for s in sources}
assigned=[s for c in CHAPTERS for s in c['sourceIds']]
assert len(assigned)==128, len(assigned)
assert len(set(assigned))==len(assigned), 'Artwork assigned more than once'
assert set(assigned)==set(source_by_id)-{'B04-01'}, sorted(set(source_by_id)-set(assigned))
for c in CHAPTERS:
    for source_id in c['sourceIds']:
        source_by_id[source_id]['chapterId']=c['id']
source_by_id['B04-01']['chapterId']='offers-partners'

manifest=dict(id='novencci-campaigns-social-media',client='Novencci',
 title='Novencci: Campaigns & Social Media', status='draft-awaiting-source-files',
 preparedOn='2026-12-14', reviewedFrom='Original images displayed in this conversation; no original bytes were exposed to the executor.',
 publicationAuthorized=True, receivedCount=129, plannedArtworkCount=128,
 visuallyRepeatedCount=1, checksumDeduplicationComplete=False,
 groupingPolicy='Campaigns and coherent visual/product families, not invented calendar months. Preserve original batch/position references. Proposed chapter order is editorial, not a dated chronology.',
 formatPolicy='The owner confirms a mix of stories, editorial photos, advertisements and organic posts. Exact file ratios and individual paid/organic usage are not verified. Offer artwork is described as promotional creative, not asserted to have run as a paid advertisement.',
 designYearPolicy='SS26 labels are visible on supplied OFFGRID artwork. Other items have no confirmed publication dates; do not assign all artwork a year or month.',
 palettePolicy='Burgundy, ivory, black, teal and blue appear in the supplied work. Draft UI colours are approximate, not measured brand specifications.',
 reviewBlockers=['Original image bytes are needed for the photographic preview, exact dimensions, file hashes and web-asset preparation.','Publication is authorized; finish source transfer, photographic preview and verification before publishing.'],
 chapters=CHAPTERS,sources=sources)

gallery=[f'assets/projects/{manifest["id"]}/{s.lower()}.webp' for s in assigned]
index={s:i for i,s in enumerate(assigned)}
project=dict(id=manifest['id'],title=manifest['title'],platform='Campaigns',format='Social Media & Editorial',
 description='Campaign design, social posts, vertical stories and editorial imagery for Novencci, a clothing brand. Collection launches, product stories, seasonal offers and partnership communication are grouped into connected visual chapters.',
 client='Novencci',year='',industry='Fashion & apparel',
 context='A collection of supplied Novencci artwork, including OFFGRID SS26 and OFFSET collection communication.',
 objective='Present the clothing, details and seasonal messages consistently across varied social formats.',
 audience='',role='Social media design',
 approach='A burgundy-led visual language links editorial model imagery, garment compositions, detail studies and promotional typography. Chapters follow campaigns and product families rather than assumed dates.',
 outcomes='',deliverables='Campaign creatives, stories, social posts and editorial imagery.',
 credits='Design: Haitham Boghdady',image='',alt='',caption='',videoUrl='',
 placeholder=False,visible=False,archived=False,galleryImages=gallery,
 brandBook=dict(headline='Collections, campaigns & everyday style.',
 introduction='Novencci’s supplied creative work moves between product detail, complete looks and seasonal communication. OFFGRID and OFFSET collection stories sit alongside fabric and colour studies, matchday jerseys, offers and partner announcements. The presentation keeps related work together while retaining each original format.',
 sectionTitle='Campaigns & visual stories',masterIndex=index['B09-05'],
 theme=dict(background='#f2ede4',text='#491c27',heading='#491c27',copy='#5f4650',border='#c9b7b4'),
 palette=[],captions=[source_by_id[s]['caption'] for s in assigned],
 chapters=[dict(title=c['title'],description=c['description'],layout=c['layout'],imageIndexes=[index[s] for s in c['sourceIds']]) for c in CHAPTERS]))
record=dict(status=manifest['status'],categoryId='social-media',publicationAuthorized=True,
 sourceCount=129,plannedGalleryCount=128,originalMediaAvailable=False,
 missing=['Original media files or a downloadable archive/folder','Landscape portfolio cover from supplied originals','Photographic preview and final implementation checks'],
 project=project, notes=['Proposed asset paths are reserved only; files have not been created.','This record is stored outside the public site; it is not imported into the public seed or published store.','No publishedAt or projectDate is assigned while this remains a draft.','Keep the visually repeated source in the manifest and verify the match by checksum before omitting a copy.'])
ROOT.mkdir(parents=True,exist_ok=True)
(ROOT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(ROOT/'project.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
lines=['# نوفينشي — مسودة التقسيم والمحتوى','',
 '**الحالة:** النشر مصرح به بطلب المالك. لم يُنشر المشروع بعد؛ نقل الصور الأصلية مطلوب لاستكمال المعاينة والتحقق.','',
 '129 صورة مستلمة في 9 دفعات؛ 128 موضعًا مقترحًا بعد استبعاد تكرار بصري واحد مؤقتًا. لا توجد مقارنة ملفات أو بصمات بعد.','',
 'التقسيم حسب الحملات والفكرة البصرية، وليس حسب شهور غير مؤكدة. الستوريز والإعلانات والبوستات والصور التحريرية تظل داخل حملتها.','',
 '## النص المقترح للموقع','',project['title'],'',project['description'],'',
 '## الفصول المقترحة','']
for i,c in enumerate(CHAPTERS,1):
    lines += [f'### {i:02d}. {c["titleAr"]} — {len(c["sourceIds"])} عملًا','',c['description'],'']
    if c['subgroups']: lines += ['التجميع الداخلي: '+ ' / '.join(c['subgroups']),'']
    lines += [f'- `{s}` — {source_by_id[s]["caption"]}' for s in c['sourceIds']]+['']
lines += ['## التكرار المقترح','', '`B04-01` يظهر مطابقًا بصريًا لـ`B03-20` (Wear it now. Pay your way). يظل كلا المصدرين في الفهرس، ويُحسم التطابق بعد وصول الملفات.','',
 '## قبل النشر','', '- ربط كل مرجع بملفه الأصلي ومراجعة المقاسات والبصمات.','- إعداد أصول ويب مع الحفاظ على الصورة كاملة.','- تجهيز غلاف مستقل من الأعمال الأصلية.','- مراجعة المعاينة المصورة على الكمبيوتر والموبايل.','- النشر مصرح به بالفعل؛ استكمال التحقق ثم النشر وتأكيد النتيجة.','']
(ROOT/'REVIEW.md').write_text('\n'.join(lines))
print(json.dumps(dict(received=len(sources),planned=len(assigned),chapters=len(CHAPTERS),counts=[(c['id'],len(c['sourceIds'])) for c in CHAPTERS]),ensure_ascii=False))
