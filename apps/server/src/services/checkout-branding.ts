import type Stripe from "stripe";

// Square icon on the public site; the apex domain redirects, so point at www directly.
const ICON_URL = "https://www.fitbrother.app/brand/app_icon.png";

export const CHECKOUT_BRANDING: Stripe.Checkout.SessionCreateParams.BrandingSettings = {
  display_name: "FitBrother",
  icon: { type: "url", url: ICON_URL },
  button_color: "#06D59F",
  border_style: "pill",
};
