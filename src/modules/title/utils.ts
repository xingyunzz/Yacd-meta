import type { TabTitleConfig, TitleSegmentKind } from '~/store/types';

type SegmentMeta = { kind: TitleSegmentKind; labelKey: string };

/** Every segment kind in palette order. */
export const TITLE_SEGMENTS: SegmentMeta[] = [
  { kind: 'backend', labelKey: 'title_seg_backend' },
  { kind: 'version', labelKey: 'title_seg_version' },
  { kind: 'appTitle', labelKey: 'title_seg_app_title' },
  { kind: 'text', labelKey: 'title_seg_text' },
];

const SEGMENT_META = Object.fromEntries(TITLE_SEGMENTS.map((m) => [m.kind, m])) as Record<
  TitleSegmentKind,
  SegmentMeta
>;

export const segmentLabelKey = (kind: TitleSegmentKind) => SEGMENT_META[kind].labelKey;

const TEXT_ID_PREFIX = 'text:';

/** segmentKindOf maps an editor item id back to its kind; text ids carry a unique suffix. */
export function segmentKindOf(id: string): TitleSegmentKind {
  return id.startsWith(TEXT_ID_PREFIX) ? 'text' : (id as TitleSegmentKind);
}

export function newTextSegmentId() {
  return TEXT_ID_PREFIX + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/** Text that a freshly added custom-text segment starts with. */
export const NEW_TEXT_SEGMENT = '·';

/** Separator choices as [value, i18n key or literal label]. */
export const SEPARATOR_OPTIONS: Array<[string, string]> = [
  [' ', 'title_sep_space'],
  [' · ', '·'],
  [' | ', '|'],
  [' / ', '/'],
  ['', 'title_sep_none'],
];

type TitleValues = { backend: string; version?: string; appTitle: string };

export function formatTabTitle(config: TabTitleConfig, values: TitleValues) {
  if (!config.enabled) return values.appTitle;
  const parts = config.segments.map((seg) => (seg.kind === 'text' ? seg.text : values[seg.kind]));
  return parts.filter(Boolean).join(config.separator) || values.appTitle;
}
