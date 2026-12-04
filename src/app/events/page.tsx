import EventsPageContent from "../../components/sections/events/eventsPageContent";
import { getEventsData } from "../../lib/content-api";

export const metadata = {
  title: "Events | Boys & Girls Brigade Surulere",
  description:
    "Upcoming gatherings, activities and past events for the Boys & Girls Brigade, Surulere Chapter.",
};

export default async function EventsPage() {
  const { events, featuredEvent, upcomingEvents, pastEvents, today } =
    await getEventsData();

  return (
    <main>
      <EventsPageContent
        today={today}
        events={events}
        featured={featuredEvent}
        upcoming={upcomingEvents}
        past={pastEvents}
      />
    </main>
  );
}
