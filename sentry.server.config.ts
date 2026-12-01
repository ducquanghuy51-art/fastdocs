import * as Sentry from "@sentry/nextjs";
import { scrubSensitiveEventData } from "./src/lib/monitoring/sentry-scrub";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.1,
    beforeSend(event) {
      return scrubSensitiveEventData(
        event as unknown as Parameters<typeof scrubSensitiveEventData>[0]
      ) as unknown as typeof event;
    },
  });
}
