export interface Skill {
  id: string; name: string; description: string; iconEmoji: string;
  colorHex: string; xp: number; level: number; createdAt: number; updatedAt: number;
}
export interface SkillTask {
  id: string; skillId: string; taskName: string; taskDescription: string;
  startDatetime: number; endDatetime: number; score: number;
  priority: 'low' | 'medium' | 'high'; status: 'pending' | 'active' | 'completed' | 'overdue';
  elapsedSeconds: number; createdAt: number; updatedAt: number; completedAt: number | null;
}
export interface TodoEntry { id: string; text: string; checked: boolean; }
export type ContentBlockType = 'text' | 'todo' | 'media';
export interface ContentBlock {
  id: string; skillTaskId: string; type: ContentBlockType; orderIndex: number;
  textContent?: string; todoEntries?: TodoEntry[]; mediaUri?: string;
  mediaType?: 'image' | 'audio' | 'video'; createdAt: number; updatedAt: number;
}
export interface RoleType {
  id: string; name: string; colorHex: string; iconEmoji: string;
  isDefault: boolean; createdAt: number;
}
export interface RoleTask {
  id: string; roleTypeId: string; taskName: string; taskDescription: string;
  startDatetime: number; endDatetime: number; score: number;
  priority: 'low' | 'medium' | 'high'; status: 'pending' | 'active' | 'completed' | 'overdue';
  elapsedSeconds: number; createdAt: number; updatedAt: number; completedAt: number | null;
}
export interface Roadmap {
  id: string; title: string; description: string;
  backgroundColor: string; createdAt: number; updatedAt: number;
}
export interface RoadmapNode {
  id: string; roadmapId: string; text: string;
  // extended shapes to support richer canvas options
  shape:
    | 'rect' | 'round' | 'circle' | 'diamond' | 'sticky' | 'tag' | 'hexagon' | 'pill'
    | 'parallelogram' | 'triangle-up' | 'triangle-down' | 'star' | 'cloud' | 'bookmark'
    | 'file' | 'capsule' | 'text' | 'arrow-right' | 'arrow-left' | 'arrow-up' | 'arrow-down'
    | 'heart';
  x: number; y: number; width: number; height: number;
  colorHex: string; textColorHex: string; fontSize: number; orderZ: number;
  // Text formatting options
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textAlign?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  // Border options
  borderWidth?: number;
  borderColor?: string;
  // Link
  link?: string;
  // Lock
  locked?: boolean;
}
export interface RoadmapConnection {
  id: string; roadmapId: string; fromNodeId: string; toNodeId: string;
  label: string; style: 'solid' | 'dashed' | 'arrow'; color?: string;
}
export interface DrawStroke {
  id: string; roadmapId: string;
  points: { x: number; y: number }[];
  color: string; width: number;
}
