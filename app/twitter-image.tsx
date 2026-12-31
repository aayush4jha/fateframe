// Same image as /opengraph-image — Twitter will fetch this path automatically.
// `runtime` must be a literal, so we restate it here instead of re-exporting.
import OGImage, { alt as ogAlt, size as ogSize, contentType as ogType } from "./opengraph-image";

export const runtime = "edge";
export const alt = ogAlt;
export const size = ogSize;
export const contentType = ogType;
export default OGImage;
