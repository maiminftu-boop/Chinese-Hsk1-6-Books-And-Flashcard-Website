// The only messages the login and signup pages may show from their address, so
// a link cannot put its own text on the page.
const PAGE_ERRORS = new Set([
  "Account service is temporarily unavailable. Please try again shortly or continue learning as a guest.",
  "Invalid email or password.",
  "Invalid admin login.",
  "Too many attempts. Please wait a few minutes and try again.",
  "This email is already registered.",
  "Password must be at least 8 characters.",
  "Please enter a valid email address.",
  "Registration failed. Please check your details and try again.",
]);

export function getPageError(value) {
  return PAGE_ERRORS.has(value) ? value : "";
}
