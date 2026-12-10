import type { CheckoutUi } from "@fitbrother/shared";
import type Stripe from "stripe";

// Square icon on the public site; the apex domain redirects, so point at www directly.
const ICON_URL = "https://www.fitbrother.app/brand/app_icon.png";

type Branding = Stripe.Checkout.SessionCreateParams.BrandingSettings;

const BASE_BRANDING: Branding = {
  display_name: "FitBrother",
  button_color: "#06D59F",
  border_style: "pill",
};

// Stripe rejects `icon` when `ui_mode` is `embedded_page`.
export function checkoutBranding(ui: CheckoutUi): Branding {
  return ui === "embedded"
    ? BASE_BRANDING
    : { ...BASE_BRANDING, icon: { type: "url", url: ICON_URL } };
}
