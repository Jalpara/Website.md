import SectionHeading from "@/components/SectionHeading";
import OssFriendCard from "@/components/OssFriendCard";
import { getAllOssFriends } from "@/lib/content";

export const metadata = {
  title: "OSS Friends",
  description: "Open-source products fetched from the Formbricks OSS Friends API.",
};

export default async function OssFriendsPage() {
  const friends = await getAllOssFriends();

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12">
      <SectionHeading
        eyebrow="OSS Friends"
        title="Open-source tools we can discover live"
        description="This page is populated from the Formbricks OSS Friends API and rendered as a first-class collection inside the site."
      />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {friends.map((friend) => (
          <OssFriendCard key={friend.href} friend={friend} />
        ))}
      </div>
    </main>
  );
}
