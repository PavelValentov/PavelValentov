# Valentov portfolio

Static personal site. Both domains serve these files. The root URL is neutral;
explicit pages live under /en/, /ru/ and /zh/. The project language switch
keeps the same project URL in the selected language.

An explicit language selection is saved in localStorage and the host-only
`pv_lang=en|ru|zh` cookie. A translated URL is never automatically redirected.
Only on the neutral root, and only without a saved selection, the client
uses the country code from the same-origin `HEAD /__visitor-country`
response header `X-Visitor-Country`. RU selects Russian; CN selects Simplified
Chinese; an unavailable, invalid or any other code leaves the English default.
Theme preference is also stored per host, with system theme as the initial default.

The country endpoint is an optional hosting-layer contract, not implemented by
the static HTML. It must use a trusted server-provided country and must not be
cached or expose any IP. The cookie carries the explicit language.
