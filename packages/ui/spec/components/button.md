# button

## Purpose

Triggers an action. One primary action per area; secondary actions use the outlined button.

## Variants

- Shape: every button with text is a pill (`radius.pill`), in the app and on the web, without shadow. Icon buttons keep `radius.control`.
- Secondary (`.gbtn`): 30px, 1px `border.default`, `surface.panel`, 12.5px/500. The ticket actions Acknowledge, Resolve and Escalate carry their key and no icon, with the label in `text.primary`; they are never filled with color. Their semantic color stays on the icon in command-palette and app-menu.
- Primary (`.pbtn`): `accent.default` fill, `text.onAccent`. The single main action of its area: Confirm, Save changes, Invite, Add client. `.pbtn.done` (`color.ok-solid`) once the action is done; `.pbtn.sm` (28px) inside popovers.
- Ghost (`.qbtn`): 28px, no border, `text.secondary`, for tertiary inline actions (Cancel, Mark as read). `.qbtn.xs` (24px, 12px) for actions inside rows and headers ("Wrong classification?", evidence-panel row actions).
- Icon (`.ibtn`): 28×28, icon only, with `aria-label` and the shortcut in `title`. `.ibtn.sm` (24×24, 13px icon) inside an AI turn: Regenerate of ticket-brief and answer-actions (Copy · Helpful · Not helpful · Regenerate).
- Link (`.lnk`): `accent.ink`, 500.
- With key (kbd at the end of the button): secondary with a single key, 2px margin ("Acknowledge A", "Resolve R", "Escalate E"); secondary and `.qbtn.xs` with a modifier shortcut, the keys together in one kbd ("Show ticket list ⌘⇧F"); primary with ↵ in the desktop sign-in (kbd with transparent fill, border `text.onAccent` at 40%, text `text.onAccent`, 4px margin). Send keeps its shortcut (⌘↵) in `title`.
- Split send (`.send`): the main part sends (⌘↵); the chevron opens a 268px popover: "Send and await reply" ⌘↵ · "Send and resolve" ⌘⇧↵ · "Send and keep open". In note mode (`.send.note`, `notes.sendAction`): lock + "Add note", no divider or chevron: a note does not change the ticket status.
- App sizes: 30px default (`size.control`), 28px (`size.control-sm`), 24px (`.qbtn.xs`) and 34px (`size.control-lg`) for form footers and page toolbars. 13px icon, 6px gap, 12.5px/500 text.
- Public web: pill buttons (`radius.pill`), 15px text, weight 600. `.md` 40px (padding 0 18) in the navigation and the period selector; `.lg` 44px (padding 0 24) for the hero and sections: `.pbtn.lg` "Request a demo" with an arrow and `.gbtn.lg` "See how it works" in white, no border, no shadow. 48px (`size.web-xl`) on plan cards, access cards and the wizard, where `.lg` takes the full width of its card. `.ibtn.lg` (44×44 pill) for the mobile menu. The provider button (Continue with Google / with SSO) is `.gbtn.lg` full width at 48px with the provider logo at 16px, on `surface.sidebar` inside the access card. White primary (`.pbtn.white`, white fill, text `color.on-field`) on the access handoff (min width 220px) and, in the app, on next-step and moment.
- Closing button (`.ctab`): 64px white pill with 17px/600 text in `color.on-field` and, at the end, a 44px `color.accent-indigo` circle with the arrow; on hover the arrow moves 3px up and right (300ms). Only on the closing band and on the first entry of the dashboard (moment); its focus ring is `text.onAccent`. Below 720px the text can take two lines (min height 60px, 16px).
- Inside the product pieces shown on the web, buttons are the app buttons (28–30px).

## States

- **default**: As described in Variants.
- **hover**: 180ms. Secondary: `surface.hover` and `border.strong`. Primary and each half of split send: brightness .93. Ghost and icon: `surface.hover` and `text.primary`. Link: underline.
- **active**: Pressed: scale .97 in 140ms with `cubic-bezier(.22,1,.36,1)`; primary drops to brightness .86 and secondary takes `border.default` as fill. Focus: 2px `accent.default` ring at 3px (`:focus-visible`); on blue and violet fields it is `text.onAccent`, on lilac and orange `color.on-field`. `.ibtn.on` (`surface.hover`) while its popover is open; `.pbtn.done` after completing.
- **disabled**: Opacity .6 and default cursor, also on Send; Send is disabled while the text is empty. Buttons never appear or move: a button that cannot be used yet shows at .6 and goes to 1 when enabled (200ms).
- **loading**: The button keeps its icon, label and size, is disabled (opacity .6) with `aria-busy="true"`, and what is loading shows as a skeleton in the piece that contains it. No spinner.
- **error**: The button returns to its default state; the containing piece reports the error (toast or bad callout).

## Accessibility

- Icons are decorative (`aria-hidden`); the label gives the name. `.ibtn` carries `aria-label`.
- A button with a key carries `aria-keyshortcuts` ("A", "R", "E"); the kbd inside is `aria-hidden` so the accessible name stays "Acknowledge".
- The Send chevron carries `aria-label` "More ways to send", `aria-haspopup="menu"` and `aria-expanded`.

## Domain value

Acknowledge, resolve and escalate a ticket with one key; send a reply from the company's Gmail in the same thread.

## Platforms

- **web**: Triage app in the browser and public web (pill variants). Below 720px the app buttons are 44px and the kbd inside them hides; `title` and `aria-keyshortcuts` stay.
- **desktop**: Triage desktop app, same component.
- **mobile**: Public web: designed (`.ibtn.lg` menu, `.ctab` on two lines below 720px). App: not designed.
