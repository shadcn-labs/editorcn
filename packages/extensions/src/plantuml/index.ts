import { Node } from "./node";
import { NodeMapping } from "./node-mapping";

export const PlantUML = {
  Node,
  NodeMapping,
};
export { plantumlSlashCommandItem } from "./slash-command-item";
export type { PlantUMLAttributes, PlantUMLOptions } from "./types";
export { renderCached, usePlantUMLTheme } from "./render";
export type { PlantUMLTheme } from "./render";
