export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidUrl(value: string): boolean {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export type BusinessFields = {
  name: string;
  googleReviewUrl: string;
  logoUrl: string | null;
  brandColor: string | null;
  ownerEmail: string;
};

export function validateBusinessFields(
  body: unknown
): { data: BusinessFields } | { error: string } {
  if (typeof body !== "object" || body === null) {
    return { error: "Invalid request." };
  }
  const { name, googleReviewUrl, logoUrl, brandColor, ownerEmail } = body as Record<
    string,
    unknown
  >;

  if (typeof name !== "string" || name.trim().length === 0) {
    return { error: "Name is required." };
  }
  if (typeof googleReviewUrl !== "string" || !isValidUrl(googleReviewUrl)) {
    return { error: "A valid Google review URL is required." };
  }
  if (typeof ownerEmail !== "string" || !EMAIL_PATTERN.test(ownerEmail)) {
    return { error: "A valid owner email is required." };
  }
  if (logoUrl && (typeof logoUrl !== "string" || !isValidUrl(logoUrl))) {
    return { error: "Logo URL must be a valid URL." };
  }
  if (brandColor && (typeof brandColor !== "string" || !HEX_COLOR_PATTERN.test(brandColor))) {
    return { error: "Brand color must be a hex code like #C0392B." };
  }

  return {
    data: {
      name: name.trim(),
      googleReviewUrl,
      logoUrl: typeof logoUrl === "string" && logoUrl.length > 0 ? logoUrl : null,
      brandColor: typeof brandColor === "string" && brandColor.length > 0 ? brandColor : null,
      ownerEmail,
    },
  };
}
