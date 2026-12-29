# Cumulative portfolio heatmap update
After the backend deploy succeeds, replace assets/portfolio-analytics.js and assets/analytics-preview.js in your portfolio GitHub Pages repository. The included index.html matches the previous portfolio heatmap patch and bumps portfolio-analytics.js to v2.6 and analytics-preview.js to v4. If your site has changed since that patch, do not overwrite index.html; update those two query versions in your current file and retain existing script attributes and the Google tag.

New clicks capture structural DOM child indices and relative coordinates inside the clicked element plus fallback normalized document coordinates; no text content or form values are collected. If an element changes or cannot be resolved, the preview uses fallback coordinates. Existing click coordinates cannot be retroactively corrected. The mobile swipe filtering and Google Analytics configuration remain unchanged.

Hard refresh the dashboard, use Visitor journeys > Heatmap, and verify the visible click report. If the preview script is blocked or missing, the preview cannot connect until it loads. Test desktop and mobile deliberately.
