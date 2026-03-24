import { SEGMENT_COLORS, type Segment } from "@/lib/newsletter/types";
import Badge from "./badge";

interface SegmentBadgeProps {
  segment: Segment;
}

export default function SegmentBadge({ segment }: SegmentBadgeProps) {
  return <Badge label={segment} color={SEGMENT_COLORS[segment]} />;
}
