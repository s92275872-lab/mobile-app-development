import { useState } from "react";
import { Page, Choices } from "../../features/discover/ui";
import { History, Saved } from "../../features/learning/Saved";
export default function Read() {
  const [tab, setTab] = useState("Learning History");
  return (
    <Page tab title="Read">
      <Choices
        items={["Learning History", "My Favorites"]}
        active={tab}
        onChange={setTab}
      />
      {tab === "Learning History" ? <History /> : <Saved />}
    </Page>
  );
}
