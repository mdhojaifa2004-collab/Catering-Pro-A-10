import type { Category } from "./types";

/**
 * Static dashboard options (image paths and menu categories) used by the dashboard
 * forms. All paths point to images that already exist in `public/images`.
 */

export const PACKAGE_IMAGES = [
  "/images/packages/royal-wedding.jpg",
  "/images/packages/ivory-elegance.jpg",
  "/images/packages/grand-buffet.jpg",
  "/images/packages/rooftop-sangeet.jpg",
  "/images/packages/birthday-bash.jpg",
  "/images/packages/pastel-birthday.jpg",
  "/images/packages/boardroom-lunch.jpg",
  "/images/packages/conference-day.jpg",
  "/images/packages/startup-nibbles.jpg",
  "/images/packages/garden-grill.jpg",
  "/images/packages/picnic-feast.jpg",
  "/images/packages/lakeside-brunch.jpg",
  "/images/packages/family-dinner.jpg",
  "/images/packages/anniversary-thali.jpg",
  "/images/packages/little-stars.jpg",
];

export const PEOPLE_IMAGES = [
  "/images/people/rafiq.jpg",
  "/images/people/mehjabin.jpg",
  "/images/people/nusrat.jpg",
  "/images/people/ayesha.jpg",
  "/images/people/farhan.jpg",
  "/images/people/tanvir.jpg",
  "/images/people/sabbir.jpg",
  "/images/people/admin.jpg",
];

export const BUSINESS_IMAGES = [
  "/images/site/chef-plating.jpg",
  "/images/site/chef-team.jpg",
  "/images/site/event-hall.jpg",
  "/images/site/hero-food.jpg",
  "/images/site/hero-main.jpg",
  "/images/site/about-story.jpg",
  "/images/site/partner-cta.jpg",
];

export const MENU_CATEGORIES = [
  "Appetizer",
  "Main Course",
  "Rice & Bread",
  "Live Counter",
  "Dessert",
  "Beverage",
];

export const CATEGORY_ICON_OPTIONS: { value: Category["icon"]; label: string }[] = [
  { value: "heart", label: "Wedding" },
  { value: "briefcase", label: "Corporate" },
  { value: "cake", label: "Birthday" },
  { value: "sun", label: "Outdoor" },
  { value: "home", label: "Family" },
];

export const RESPONSE_TIME_OPTIONS = [
  "Within 1 hour",
  "Within 2 hours",
  "Within 4 hours",
  "Same day",
  "Within 24 hours",
];

export const EVENT_TYPE_SUGGESTIONS = [
  "Wedding Reception",
  "Holud / Gaye Holud",
  "Birthday Party",
  "Corporate Lunch",
  "Annual Conference",
  "Family Gathering",
  "Anniversary Dinner",
  "Outdoor Picnic",
  "Product Launch",
  "Bridal Shower",
];

export function imageExists(src: string) {
  return PACKAGE_IMAGES.includes(src);
}
