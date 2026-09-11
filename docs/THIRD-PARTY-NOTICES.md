# Assets and dependencies

## Supplied business material

The Big Belly BBQ logo, food/event photography, two original MP4 videos, printed menu PNG, menu data, awards and business copy came from the supplied project. They remain subject to their original owners' rights. No permission to redistribute them as a general-purpose open-source asset pack is implied. The business owner must confirm publication rights.

## Runtime components

- **DM Sans** and **Fraunces**: self-hosted from Fontsource packages; SIL Open Font License. Copies are included in `dist/licenses/dm-sans.txt` and `fraunces.txt`.
- **PHPMailer 7**: LGPL 2.1. Only its three required unmodified runtime PHP classes are packaged, with the upstream license at `dist/licenses/phpmailer.txt`. The Composer lockfile records the upstream distribution/source. See [PHPMailer](https://github.com/PHPMailer/PHPMailer).
- **React and React DOM**: MIT licenses included in `dist/licenses/react.txt` and `react-dom.txt`. Their bundled license comments are retained by the build. See [React](https://github.com/facebook/react).

Build/test tools (TypeScript, Vite, ESLint, Prettier, Lighthouse, Fontsource packaging, npm and Composer dependencies) are recorded in their lockfiles. They are not shipped as dependency folders in either handoff ZIP. Install them using the documented commands to obtain their upstream notices.

The repository is private by default. No blanket open-source license has been assigned to the owner's site or business assets. Add a code license only after the owner chooses the desired licensing terms.
