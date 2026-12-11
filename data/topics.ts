export type TopicId = string;
export interface Topic {
  id: TopicId;
  name: string;
  nameZh: string;
  shortName: string;
  shortNameZh: string;
  intro: string;
  introZh: string;
  group: "Ideas & people" | "Arts & expression" | "Places & past" | "Nature & knowledge";
  aliases: readonly string[];
}

// Shared metadata for discovery, preferences and the personal map. Existing IDs
// remain stable; new topics require no extra filter or preference UI branches.
export const topics: readonly Topic[] = [
  { id: "philosophy", name: "Philosophy & Thought", nameZh: "哲学与思想", shortName: "Philosophy", shortNameZh: "哲学", group: "Ideas & people", intro: "Meaning, freedom, ethics, and philosophical traditions.", introZh: "意义、自由、伦理与哲学传统。", aliases: ["philosophy", "哲学", "哲思"] },
  { id: "history", name: "History & Civilization", nameZh: "历史与文明", shortName: "History", shortNameZh: "历史", group: "Places & past", intro: "Lives, events and the worlds people built.", introZh: "人物、事件与人类建立的文明。", aliases: ["history", "civilization", "历史", "史学", "文明"] },
  { id: "art", name: "Art & Aesthetics", nameZh: "艺术与美学", shortName: "Art", shortNameZh: "艺术", group: "Arts & expression", intro: "Images, materials and ways of seeing beauty.", introZh: "图像、材料与观看美的方式。", aliases: ["art", "aesthetics", "艺术", "美学", "美术"] },
  { id: "psychology", name: "Psychology & Cognition", nameZh: "心理学与认知", shortName: "Psychology", shortNameZh: "心理学", group: "Ideas & people", intro: "Memory, attention, emotion, and social behavior.", introZh: "记忆、注意力、情绪与社会行为。", aliases: ["psychology", "cognition", "心理", "心理学", "认知"] },
  { id: "literature", name: "Literature & Writing", nameZh: "文学与写作", shortName: "Literature", shortNameZh: "文学", group: "Arts & expression", intro: "Stories, poetry and finding a voice in words.", introZh: "故事、诗歌与文字中的个人声音。", aliases: ["literature", "writing", "文学", "写作"] },
  { id: "music", name: "Music & Listening", nameZh: "音乐与聆听", shortName: "Music", shortNameZh: "音乐", group: "Arts & expression", intro: "Sound, rhythm and the cultures of listening.", introZh: "声音、节奏与聆听的文化。", aliases: ["music", "音乐", "乐曲"] },
  { id: "film", name: "Film & Cinema", nameZh: "电影与影像", shortName: "Film", shortNameZh: "电影", group: "Arts & expression", intro: "Moving images, storytelling and cinematic language.", introZh: "动态影像、叙事与电影语言。", aliases: ["film", "cinema", "movies", "电影", "影视", "影像"] },
  { id: "architecture", name: "Architecture & Space", nameZh: "建筑与空间", shortName: "Architecture", shortNameZh: "建筑", group: "Places & past", intro: "Buildings, cities and how spaces shape daily life.", introZh: "建筑、城市与空间如何塑造日常生活。", aliases: ["architecture", "建筑", "空间", "建筑学"] },
  { id: "anthropology", name: "Anthropology & Culture", nameZh: "人类学与文化", shortName: "Anthropology", shortNameZh: "人类学", group: "Ideas & people", intro: "Everyday practices, rituals and different ways of living.", introZh: "日常实践、仪式与不同的生活方式。", aliases: ["anthropology", "人类学", "民族学", "文化"] },
  { id: "sociology", name: "Sociology & Society", nameZh: "社会学与社会", shortName: "Sociology", shortNameZh: "社会学", group: "Ideas & people", intro: "Belonging, institutions and relationships between people.", introZh: "归属、制度与人与人之间的关系。", aliases: ["sociology", "society", "社会", "社会学"] },
  { id: "language", name: "Language & Linguistics", nameZh: "语言与语言学", shortName: "Language", shortNameZh: "语言", group: "Ideas & people", intro: "Words, meaning and the many ways we communicate.", introZh: "词语、意义与多样的交流方式。", aliases: ["language", "linguistics", "语言", "语言学"] },
  { id: "religion", name: "Religion & Belief", nameZh: "宗教与信仰", shortName: "Religion", shortNameZh: "宗教", group: "Ideas & people", intro: "Belief, sacred traditions and questions of existence.", introZh: "信仰、神圣传统与存在之问。", aliases: ["religion", "belief", "宗教", "信仰"] },
  { id: "mythology", name: "Mythology & Folklore", nameZh: "神话与民俗", shortName: "Mythology", shortNameZh: "神话", group: "Ideas & people", intro: "Legends, shared stories and the imagination of communities.", introZh: "传说、共同的故事与群体想象。", aliases: ["mythology", "folklore", "myth", "神话", "民俗", "传说"] },
  { id: "archaeology", name: "Archaeology & Heritage", nameZh: "考古与遗产", shortName: "Archaeology", shortNameZh: "考古", group: "Places & past", intro: "Objects, traces and understanding lives through material evidence.", introZh: "通过器物、遗迹与物质证据理解过去的生活。", aliases: ["archaeology", "archeology", "heritage", "考古", "考古学", "遗产"] },
  { id: "design", name: "Design & Everyday Life", nameZh: "设计与日常", shortName: "Design", shortNameZh: "设计", group: "Arts & expression", intro: "Objects, choices and thoughtful ways of making things.", introZh: "物件、选择与用心造物的方式。", aliases: ["design", "设计"] },
  { id: "photography", name: "Photography & Seeing", nameZh: "摄影与观看", shortName: "Photography", shortNameZh: "摄影", group: "Arts & expression", intro: "Light, framing and the stories a photograph can hold.", introZh: "光线、构图与照片承载的故事。", aliases: ["photography", "photos", "摄影", "照片"] },
  { id: "theatre", name: "Theatre & Performance", nameZh: "戏剧与表演", shortName: "Theatre", shortNameZh: "戏剧", group: "Arts & expression", intro: "Stages, bodies and stories brought to life.", introZh: "舞台、身体与被演绎出来的故事。", aliases: ["theatre", "theater", "performance", "戏剧", "表演", "舞台"] },
  { id: "geography", name: "Geography & Place", nameZh: "地理与地方", shortName: "Geography", shortNameZh: "地理", group: "Places & past", intro: "Landscapes, journeys and the meanings people give to places.", introZh: "景观、旅途与人们赋予地方的意义。", aliases: ["geography", "地理", "人文地理", "地方"] },
  { id: "nature", name: "Nature & Ecology", nameZh: "自然与生态", shortName: "Nature", shortNameZh: "自然", group: "Nature & knowledge", intro: "Living worlds and our relationship with the environment.", introZh: "生命世界与人和环境之间的关系。", aliases: ["nature", "ecology", "自然", "生态"] },
  { id: "science", name: "Science & Human Questions", nameZh: "科学与人文", shortName: "Science", shortNameZh: "科学", group: "Nature & knowledge", intro: "Discovery, evidence and how knowledge changes our view of life.", introZh: "发现、证据与知识如何改变我们对生活的理解。", aliases: ["science", "科学", "科学史"] },
];
export const topicGroups = ["Ideas & people", "Arts & expression", "Places & past", "Nature & knowledge"] as const;
export const getTopic = (id: string) => topics.find(topic => topic.id === id);
export const topicName = (id: string) => getTopic(id)?.name ?? id;
