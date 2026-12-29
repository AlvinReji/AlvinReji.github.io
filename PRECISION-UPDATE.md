# Precision heatmap website
After Render deploys the backend patch, replace assets/portfolio-analytics.js and assets/analytics-preview.js in the portfolio repository. Replace index.html from this patch only if it has not been edited since the previous heatmap patch. Otherwise keep your current index.html and bump the references to portfolio-analytics.js?v=2.5 and analytics-preview.js?v=2, retaining the existing attributes and Google tag.

New legitimate pointer clicks/taps use 1,000×1,000 normalized positions. The tracker discards moved, cancelled, scrolled, long-press touch, multi-touch and synthetic gestures. Scroll depth still works separately. Google Analytics configuration and existing privacy checks are unchanged. Preview mode remains excluded from tracking.

Test on a real phone: swipe and scroll with no taps, then make several deliberate taps; verify only taps add new spatial points. Test desktop clicks and project modals too. Existing legacy points cannot be reconstructed as precise positions.
