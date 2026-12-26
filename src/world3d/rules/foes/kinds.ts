// Every kind of monster. A new one goes in `FoeKind`, here, and in
// view/foes/index.ts.

import { slime } from "./slime";
import { thornling } from "./thornling";
import type { FoeKind, FoeRules } from "./types";

export const FOES: Readonly<Record<FoeKind, FoeRules>> = { slime, thornling };
