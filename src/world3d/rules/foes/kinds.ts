// Every kind of monster. A new one goes in `FoeKind`, here, and in
// view/foes/index.ts.

import { dokka } from "./dokka";
import { slime } from "./slime";
import { slimeKing } from "./slimeKing";
import { thornling } from "./thornling";
import type { FoeKind, FoeRules } from "./types";

export const FOES: Readonly<Record<FoeKind, FoeRules>> = { slime, thornling, dokka, slimeKing };
