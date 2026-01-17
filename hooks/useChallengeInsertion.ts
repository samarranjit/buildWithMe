import { collection, doc, getFirestore, setDoc } from "firebase/firestore";

// Initialize Firestore (assuming Firebase has already been initialized)
const db = getFirestore();

const challengesData = [
  {
    id: "sunrise-writing",
    title: "Sunrise Writing Circle",
    host: "@createclub",
    participants: 762,
    category: "writing",
    region: "Global • Async",
    streakHighlight: "Average streak: 9 days",
    daysRemaining: 18,
    createdDaysAgo: 4,
    trendScore: 92,
    tags: ["30 days", "Stories"],
    coverColor: "#fff1f7",
    accent: "#db2777",
  },
  {
    id: "build-in-public",
    title: "Build in Public Lab",
    host: "@shipmates",
    participants: 1843,
    category: "coding",
    region: "Remote • Global",
    streakHighlight: "Avg streak: 14 days",
    daysRemaining: 42,
    createdDaysAgo: 2,
    trendScore: 98,
    tags: ["Open source", "Daily log"],
    coverColor: "#e0f2ff",
    accent: "#0284c7",
  },
  {
    id: "100-gym",
    title: "100 Days of Movement",
    host: "@kincollective",
    participants: 1294,
    category: "fitness",
    region: "Hybrid • 38 cities",
    streakHighlight: "Avg streak: 11 days",
    daysRemaining: 63,
    createdDaysAgo: 9,
    trendScore: 84,
    tags: ["Strength", "Mobility"],
    coverColor: "#ecfccb",
    accent: "#65a30d",
  },
  {
    id: "calm-labs",
    title: "Mindful Maker Sprint",
    host: "@calmlabs",
    participants: 514,
    category: "wellness",
    region: "Live • PST",
    streakHighlight: "Avg streak: 6 days",
    daysRemaining: 5,
    createdDaysAgo: 14,
    trendScore: 71,
    tags: ["Breathwork", "Journaling"],
    coverColor: "#f5ecff",
    accent: "#9333ea",
  },
  {
    id: "maker-30",
    title: "30 Day Hardware Build",
    host: "@makerlab",
    participants: 327,
    category: "maker",
    region: "Hybrid • EU",
    streakHighlight: "Avg streak: 5 days",
    daysRemaining: 11,
    createdDaysAgo: 7,
    trendScore: 65,
    tags: ["Prototyping", "Accountability"],
    coverColor: "#fff7e6",
    accent: "#f97316",
  },
];

async function addChallengesToFirestore() {
  const challengesCollectionRef = collection(db, "Challenges");

  try {
    const promises = challengesData.map(async (challenge) => {
      // Use the 'id' field from your object as the document ID
      const docRef = doc(challengesCollectionRef, challenge.id);
      await setDoc(docRef, challenge);
      console.log(`Document with ID: ${challenge.id} successfully written!`);
    });

    await Promise.all(promises);
    console.log("All challenges successfully added to Firestore!");
  } catch (error) {
    console.error("Error adding challenges: ", error);
  }
}

addChallengesToFirestore();
