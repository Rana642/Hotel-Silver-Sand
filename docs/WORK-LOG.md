# Work Log - Hotel Silver Sand

## 2026-12-21 (Google Ads: audit aur fixes)
- **Audit:** account 4063371094 ka balance ~20 Nov se khatam tha (49,013/49,000). 21 Dec tak limit 59,000 ho gayi. Mar-Jun ki zyada tar "conversions" Maps Directions thin; asal leads ~36 (Search par ~715 PKR fi lead). "Hotel elegant in Gulgasht Multan" naam ki campaign is account se ~5,270 PKR kharch kar gayi thi (paused).
- **Live changes (Shoaib ne card par manzoor kiya):** "HSS | Search | Hotel in Multan (Non-brand) | Oct-26" dobara ENABLED (1,700 PKR/din). "Booking Request" ko primary conversion banaya.
- **Pending:** campaign-level goals (PMax Maps & Search = Directions + Maps calls; Search = leads). ABS tool is resource ko mutate nahi kar pata. PMax ad strength POOR. PMax headlines "Book 7+ Days, Save 25%" aur "Free Cancellation" ko /reservations par live offer se confirm karna hai.
- **Client ke liye matlab:** sab se sasti leads wali campaign wapas chal rahi hai.

## 2026-12-21 (Google Ads: ad lines + 2-campaign pattern)
- **Ads (Shoaib ne manzoor kiya):** 7 RSAs update: "From PKR 4,536/Night" hataya, "Save 10%" -> "Save 25%", review counts -> "Rated 3.8 on Google", "Best Rate Guaranteed" -> "Best Direct Rate".
- **Pattern (Shoaib ne manzoor kiya):** Brand aur PMax Maps & Search PAUSE. Nayi "HSS | Search | Near Me (Maps) | Dec-26" (id 24663235369), 700 PKR/din, Multan, 9 keywords, 13 negatives (elegant, shiza waghera), 1 RSA sirf Silver Sand facts se. Non-brand ON (1,700). Kul 2,400 PKR/din.

## 2026-12-21 (Google Ads: guest types coverage, Shoaib ne manzoor kiya)
- Non-brand: location 4 shehar -> Pakistan + UAE + Saudi + UK (presence or interest). Naya group 'near-cantt-station-airport' (5 keywords + RSA). 5 planning ads mein 'Book Before You Travel'. Maps ad mein 'Room Ready Tonight'.
- **Note:** "hotel room tonight" / "hotel for tonight" keywords Google ne Clickbait policy par reject kiye; add nahi hue.

## 2026-12-21 (Google Ads: campaign-level conversion goals, API se)
- ABS fix (partialFailure hataya, Portfolio PR #1) Hostinger par deploy hua, phir goals API se lagaye.
- Maps campaign 24663235369: Get directions ON, Calls ON; Purchase, Page view, App download, Lead form, Website contact off. Non-brand 24246154507: Page view aur App download off.
- **Note:** "Contact (Google hosted)" goal Google ne Search campaign mein biddable nahi hone diya, is liye Maps campaign directions + calls par bid karti hai.
- **Client ke liye matlab:** Maps campaign ab sirf Maps directions aur calls ke liye optimise hoti hai, Search campaign website booking, WhatsApp aur calls ke liye.


## 2026-12-22 (Google Ads: Search campaign city targeting, Shoaib ne manzoor kiya)
- Search campaign 24246154507: Pakistan, UAE, Saudi, UK hataye. 14 shehar lagaye: Multan; main Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad; test Rahim Yar Khan, Bahawalpur, Khanewal, DG Khan, Vehari; global Dubai, Jeddah, Doha. Targeting PRESENCE_OR_INTEREST -> PRESENCE.
- Wajah: city demand data (KB city-demand-2026-12-22, Meta data) + Google 30-din location report (Doha 4 clicks / 3 leads, Vehari clicks, Multan sab se zyada leads). Gujranwala, Sialkot, UK nikale.
- **Pending:** 2 hafte baad shehar-wise result dekh kar test cities rakhein ya hatayein.
- **Client ke liye matlab:** budget sirf un shehron par lagega jahan se log Multan ke hotel dhoondte hain.


## 2026-12-23 (Google Ads: call button, Shoaib ne manzoor kiya)
- 0300 8720939 ka call button (KB NAP/GBP number) Non-brand aur Maps campaign dono par laga diya.
- **Client ke liye matlab:** guest ab ad se seedha hotel ko call kar sakta hai.
