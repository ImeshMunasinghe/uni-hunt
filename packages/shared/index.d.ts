// Shapes sent between the API and the web app. Types only, so there is nothing to build.
export type EventStatus = 'draft' | 'live' | 'ended';

export interface EventSummary {
  name: string;
  slug: string;
  status: EventStatus;
}
