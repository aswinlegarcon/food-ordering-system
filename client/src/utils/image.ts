import { SyntheticEvent } from "react";

export const FALLBACK_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=1200&q=80";

export const applyImageFallback = (event: SyntheticEvent<HTMLImageElement, Event>) => {
  const img = event.currentTarget;
  if (img.src !== FALLBACK_FOOD_IMAGE) {
    img.src = FALLBACK_FOOD_IMAGE;
  }
};
