import { useLocalSearchParams } from "expo-router";
import JournalEditor from "../features/notes/JournalEditor";

export default function Compose() {
  const { source, question, edit } = useLocalSearchParams<{
    source?: string;
    question?: string;
    edit?: string;
  }>();
  return <JournalEditor source={source} question={question} edit={edit} />;
}
