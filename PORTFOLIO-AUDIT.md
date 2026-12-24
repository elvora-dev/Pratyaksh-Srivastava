# Portfolio comparison and interaction audit

The reference was the RURI copy in Framer. I opened Home, Work, About, Contact, all five CMS project entries and the 404 layout through Framer MCP. I inspected the saved structure and link targets and compared desktop screenshots for the six distinct page layouts. The editor’s preview URL returned HTTP 400 when opened in standalone Chromium, so the click results below come from the local React site. Exact visual and animation timing parity remains unverified.

| Page | Findings and local checks |
|---|---|
| Home | Corrected the featured project arrangement and portrait order. The hero CTA opens Work. Project images, titles and text links reach their corresponding entries. Research figures lead to the networking paper or forecasting repository. More About Me opens About. |
| Work | Restored the alternating portrait and panoramic entries. All 15 local project links reached the expected detail pages. |
| About | Restored the side-by-side introduction, full-width blue statement, technical practice grid, open-source illustration and Work link. The four practice entries have no destination in the Framer structure and appear as static content locally. |
| Contact | Aligned the artwork, numbered inquiry guidance, social links and compact footer. Verified the email target, social targets and résumé PDF. |
| Optimized Moirai | The archive link returned to Work. The source points to the forecasting repository. Next opened Wireless Sensor Networks. |
| Wireless Sensor Networks | Restored the paper-page and energy-consumption gallery. The source PDF loaded. Next opened Defect Quality Predictor. |
| Defect Quality Predictor | The source points to its project repository. Next opened Visual Defect Classifier. |
| Visual Defect Classifier | The source points to its classifier repository. Next opened Manufacturing Knowledge Agent. |
| Manufacturing Knowledge Agent | The source points to its project repository. The final archive link returned to Work. |
| 404 | Home and Work recovery links passed. The radar changed to “Signal acquired” on hover. The compact footer uses the same navigation as Contact. |

## Browser results

- Chromium loaded all ten routes at 375, 810 and 1200 CSS pixels. Every image element decoded, and the document width stayed within the viewport in all 30 checks.
- The desktop pass exercised 63 links across page content and shared navigation. Internal links reached their destinations. Both local documents returned PDF data. External and email clicks were intercepted to inspect their targets. Remote page availability and mail delivery were outside this check.
- All three mobile menu destinations opened. Escape closed the menu. No uncaught JavaScript errors were recorded in the route and click pass.
- With regular motion enabled, the desktop navigation wipe and hero button wipe changed transform on hover, the project artwork spring responded, the 404 radar acquired its target, and a wheel gesture activated smooth scrolling. The route and layout sweep used reduced motion.
- The production build passed. Desktop screenshots still show some differences in typography, section spacing and image framing.

## Visual fidelity pass

The [desktop comparison](./PORTFOLIO-COMPARISON.pdf) shows the Framer render on the left and local Chromium on the right at 1200 CSS pixels wide. The local captures use reduced motion. The 404 radar consequently shows its acquired state.

| Area | Difference found | Local correction |
|---|---|---|
| Palette | Background and ink already matched. Several rules, section labels and secondary descriptions used the wrong token. | Used Framer ink for primary dividers, stroke for secondary dividers, accent text for indices and muted ink for supporting copy. |
| Header and footer | Desktop nav distributed three links with an extra gap. The footer inherited a single outer margin across pages. Its invitation and wordmark were undersized. | Matched the 61% navigation width, link padding, heading weight, footer column gap and invitation font. Restored route-specific footer spacing. |
| Home | Project backing colors were concealed by image cropping. The research heading, figure captions, project numbers and archive rows used different type settings. | Restored the three colored media frames, contained artwork, project metadata colors, mono captions and responsive thumbnail sizes. Corrected the tablet and phone hero dimensions. |
| Work | Project descriptions were smaller and some archive entries lacked an ink divider. | Matched the 20px body preset, heading spacing and chapter separators. |
| About | Practice titles used the condensed display face. Body color, manifesto copy and practice row separators differed. | Applied Space Grotesk to the small headings, matched the manifesto color roles and inserted the divider between practice rows. |
| Contact | The postal disc was an opaque light blue. Inquiry prompts used the wrong heading face and had no separating rules. | Applied the source navy at 17% opacity, restored the corner offsets, prompt typography and separators. |
| Project details | The masthead used the general display preset. The cover sat on flat navy. | Used the responsive Project Title preset, corrected the summary measure, restored the blurred artwork with a 22% navy tint, and resized the next-project cover. |
| 404 | The copy and actions were stacked differently. The radar grid extended to the edge and lacked registration marks. | Centered the desktop recovery section in its 90vh container, restored the horizontal actions, inset grid and four corners. |

The source tokens are navy `#0B1425`, ink `#E4EDFA`, accent `#6B9EFF`, muted ink `#A8B9D0`, stroke `#344863`, accent text `#96BAFF` and on-accent text `#081426`.

| Desktop document height in CSS pixels | Framer | Local |
|---|---:|---:|
| Home | 5687 | 5710 |
| Work | 5104 | 5109 |
| About | 3536 | 3519 |
| Contact | 1958 | 1918 |
| Optimized Moirai | 4006 | 4023 |
| 404 | 1334 | 1311 |

These measurements describe total page height. Individual text wraps, artwork crops and section positions can still differ. Live interaction timing inside the embedded Framer preview remains unverified.
