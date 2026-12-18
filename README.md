**English** · [Русский](README.ru.md) · [Project website](https://unioneon.github.io/TypeSwitch/)

![TypeSwitch — choose a font for each site](assets/social.png)

<p align="center"><a href="https://github.com/unioneon/TypeSwitch/releases/latest/download/TypeSwitch-1.2.zip"><strong>Download TypeSwitch 1.2 · ZIP</strong></a>　<a href="https://github.com/unioneon/YouTube-Marquee-Cyr">Explore YouTube Marquee Cyr ↗</a></p>

Try a different font in one tab or save it for a site. Replace all page text or just one font family, such as the one used for headlines. Other sites keep their own typography.

## Installation

Extract the [extension ZIP](https://github.com/unioneon/TypeSwitch/releases/latest/download/TypeSwitch-1.2.zip) to a folder you can keep. Copy the address for your desktop browser into the address bar.

| Browser | Address |
| --- | --- |
| Yandex Browser | `browser://extensions` |
| Google Chrome | `chrome://extensions` |
| Microsoft Edge | `edge://extensions` |

1. Enable **Developer mode**. In Yandex Browser, look in the upper-right corner.
2. Click **Load unpacked** and select the folder containing `manifest.json`. If you downloaded the repository source, select its `extension` subfolder.
3. Pin the **Тя** icon to your toolbar and refresh any open tabs. Keep the extracted folder in place.

**Tested in Yandex Browser.** All three screenshots below were taken in Yandex Browser with the Russian interface before the 1.2 release. Starting with 1.2, TypeSwitch follows your browser’s interface language.

## Cyrillic on YouTube

Open a video, click **Тя** and choose a title weight. Try **Medium · 500** first. Click **Load from GitHub and apply** and keep the popup open until the download finishes.

[![TypeSwitch on a YouTube video with a Russian title](assets/popup.png)](assets/popup.png)

TypeSwitch downloads all six weights from the [YouTube Marquee Cyr](https://github.com/unioneon/YouTube-Marquee-Cyr) repository, verifies their SHA-256 hashes and caches them locally. No system installation is required for YouTube. To use the fonts in Figma or another editor, download the [TTF bundle](https://github.com/unioneon/YouTube-Marquee-Cyr/releases/latest/download/YouTubeMarqueeCyr-6-TTF.zip).

| Channel and video cards | Title below the player |
| --- | --- |
| [![Team Spirit CS channel](assets/channel.png)](assets/channel.png) | [![Mixed Latin and Cyrillic title](assets/video.png)](assets/video.png) |

Click a screenshot to inspect the lettering at full size.

## Use your own fonts on other sites

1. Choose **All page text** or a single family. The number next to each name counts elements that list it first in CSS. The browser may use fallback fonts for individual characters.
2. Search your installed fonts, check the sample and click **Apply to tab**. The change lasts until you reload.
3. Click **Remember for this site** to apply your choice automatically. **Reset** restores the original appearance and removes the saved setting.

## Access and limitations

TypeSwitch reads the font list locally. It never uploads page text or your font list. Saving a font requests access to that site for future visits. Settings and cached fonts stay in the browser.

TypeSwitch changes text in the main document. It cannot change text inside videos, images, embedded frames or protected browser pages.

**YouTube Marquee Cyr is for non-commercial use only.** This independent project is unaffiliated with Google or YouTube and claims no rights to the YouTube trademark. The original font and material shown in the screenshots belong to their respective owners.
