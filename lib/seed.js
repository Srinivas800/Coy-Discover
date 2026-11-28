// Deterministic seed: 32 mock profiles. `likesMe` is SERVER-ONLY and never sent to the client.
const names = [
  "Aanya",
  "Rohan",
  "Meera",
  "Kabir",
  "Isha",
  "Arjun",
  "Diya",
  "Vivaan",
  "Saanvi",
  "Aditya",
  "Tara",
  "Neil",
  "Anika",
  "Karan",
  "Riya",
  "Dev",
  "Naina",
  "Yash",
  "Pooja",
  "Rahul",
  "Zoya",
  "Ishaan",
  "Kiara",
  "Veer",
  "Myra",
  "Aarav",
  "Sana",
  "Kunal",
  "Ira",
  "Manav",
  "Leela",
  "Samar",
];
const places = [
  "IIT Hyderabad",
  "IIIT Hyderabad",
  "BITS Pilani",
  "Osmania University",
  "Hyderabad",
  "Bangalore",
  "Mumbai",
  "Delhi University",
  "NIT Warangal",
  "Pune",
  "Chennai",
  "ISB Hyderabad",
];
const interests = [
  "Hiking",
  "Coffee",
  "Indie music",
  "Cricket",
  "Photography",
  "Anime",
  "Cooking",
  "Gaming",
  "Poetry",
  "Stand-up comedy",
  "Yoga",
  "Travel",
  "Football",
  "Startups",
  "Painting",
  "Podcasts",
  "Dancing",
  "Reading",
  "Biryani",
  "Road trips",
];
const bios = [
  "Professional overthinker, amateur chef.",
  "Will trade playlists for chai.",
  "Looking for someone to get lost with.",
  "Sunday person. Ask me about my plants.",
  "Gym at 6am, memes at 6pm.",
  "Weekend trekker, weekday coder.",
  "Here for good conversations and better food.",
  "Dog person. Night owl. Terrible at texting back.",
  "Collects vinyl and bad puns.",
  "Part-time dreamer, full-time snack enthusiast.",
];

let s = 42;
const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
const pick = (arr, n) => {
  const a = [...arr];
  const out = [];
  while (out.length < n) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]);
  return out;
};

export function makeProfiles() {
  const list = names.map((name, i) => ({
    id: i + 1,
    name,
    age: 19 + Math.floor(rnd() * 10),
    photo: `https://picsum.photos/seed/coy${i + 1}/600/800`,
    bio: bios[Math.floor(rnd() * bios.length)],
    place: places[Math.floor(rnd() * places.length)],
    interests: pick(interests, 3 + Math.floor(rnd() * 2)),
    likesMe: i % 3 !== 2 && rnd() > 0.15,
  }));
  // shuffle so likers are not clustered (feed order must not leak who liked you)
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
