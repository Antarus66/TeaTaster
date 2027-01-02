# Gateway visual review

The membership-contract gateway served the integrated candidate on 127.0.0.1:58321. Browser viewport sizes were 390 × 844 and 1440 × 844. Images were captured in English and Ukrainian. Profile images use full-page capture. Other images use viewport capture.

The approved profile story is `pages-prototypes-membership--b` revision 1. Compare `profile-<width>-<locale>.png` with `gateway-evidence-profile-<width>-<locale>.png`. The production card keeps the tier, benefit, duration, fallback and terraces. The account page adds its existing details and privacy sections.

The approved administration story is `pages-prototypes-membership-administration--review` revision 3. Compare `matrix-<width>-<locale>.png` and `grants-<width>-<locale>.png` with the corresponding gateway `plans` and `grants` images. Production uses the shared Table, compact cell padding, paper surface, tint header and sticky first matrix column. Production contains only the implemented premium benefit. Its grant table contains the disposable test membership.

The recipient page uses the approved terraces and gift message. Compare the approved `email-<width>-<locale>.png` with `gateway-evidence-recipient-<width>-<locale>.png`. The recipient page adds account confirmation and proof controls. The approved email template still needs a separate real mail-client comparison.

The temporary administrator, grant and invitation used synthetic values. The test did not accept the invitation or send email. The invitation token was removed from the URL before capture. The temporary records were removed after review.

Permanent story examples include `pages-current-membership--active`, `pages-current-membership--ukrainian`, `pages-membership-administration--plans`, `pages-membership-administration--phone`, `pages-membership-administration--invitation`, `pages-membership-administration--invitations-ukrainian`, and `organisms-membership-invitation--confirm`. Storybook and gateway are independent render paths. Verify all interaction and required design checks before prototype removal.
