export const PROFILE_NAME_MIN = 2;
export const PROFILE_NAME_MAX = 80;
export const PROFILE_ADDRESS_MAX = 300;
export const PROFILE_PHONE_PATTERN = /^[0-9+\-\s()]{6,20}$/;

export const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export function validateProfileName(value: string): string | null {
  const name = value.trim();
  if (!name) return "Full name is required.";
  if (name.length < PROFILE_NAME_MIN) return `Full name must be at least ${PROFILE_NAME_MIN} characters.`;
  if (name.length > PROFILE_NAME_MAX) return `Full name must be ${PROFILE_NAME_MAX} characters or fewer.`;
  return null;
}

export function validateProfilePhone(value: string, required = false): string | null {
  const phone = value.trim();
  if (!phone) return required ? "Phone number is required." : null;
  if (!PROFILE_PHONE_PATTERN.test(phone)) {
    return "Add a valid phone number (6–20 digits, spaces, +, -, or parentheses).";
  }
  return null;
}

export function validateProfileAddress(value: string): string | null {
  if (value.trim().length > PROFILE_ADDRESS_MAX) {
    return `Address must be ${PROFILE_ADDRESS_MAX} characters or fewer.`;
  }
  return null;
}

export function validateProfileImageFile(file: File): string | null {
  if (!PROFILE_IMAGE_TYPES.includes(file.type)) {
    return "Please choose a JPG, PNG, WebP or GIF image.";
  }
  if (file.size > PROFILE_IMAGE_MAX_BYTES) {
    return "Image must be 5 MB or smaller.";
  }
  return null;
}
