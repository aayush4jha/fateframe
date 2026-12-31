// Same icon as /icon — Apple devices will fetch this path automatically.
// `runtime` must be a literal, so we restate it here instead of re-exporting.
import Icon, { size as iconSize, contentType as iconType } from "./icon";

export const runtime = "edge";
export const size = iconSize;
export const contentType = iconType;
export default Icon;
