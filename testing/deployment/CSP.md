# Local browser-policy contract

Only the private Next renderer supplies X-Tea-Style-Nonce on an HTML response. Each render draws 16 fresh random bytes and returns exactly one canonical standard base64 value (24 characters ending in two padding signs). The document's data-n-css marker, server Emotion styles and hydrated styles must agree. Keep the value out of script permissions, JSON, storage, logs and other responses. HTML is private, no-store with no reusable validator.

The gateway strips incoming nonce, mode and policy hints and hides the private response field. Accept text/html with no parameters or a UTF-8 charset. Missing, malformed, repeated or non-HTML inputs grant only same-origin stylesheets. A nonce-bearing page without a matching policy fails verification. Never print actual values in assertion messages.

CSP_MODE defaults to report-only. The sole alternative is enforce. Only delivery changes. Both modes enforce frame denial independently. The independent expectations and short-lived response cases in csp.py are used by the HTTPS test. The client case sends forged input to an upstream that omits its own header. All values use local fixtures.

From frontend run `node ../testing/deployment/csp.cjs` to check the observer. Matching styles must apply in either mode. The missing and foreign style elements and literal attribute must each report in both modes and apply only in report-only. Separate application documents must have zero events. Never persist URLs, source, samples or headers.
