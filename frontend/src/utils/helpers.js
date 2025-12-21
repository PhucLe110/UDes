import { translations } from "./translations";

export function formatTimeAgo(isoString, currentLanguage = "vi") {
  const date = new Date(isoString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  const t = translations[currentLanguage];

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " " + t.yearsAgo;

  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " " + t.monthsAgo;

  interval = seconds / 604800;
  if (interval > 1) return Math.floor(interval) + " " + t.weeksAgo;

  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " " + t.daysAgo;

  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " " + t.hoursAgo;

  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " " + t.minutesAgo;

  return t.justNow;
}

export const avatars = [
  "https://i.pinimg.com/1200x/a0/5c/bb/a05cbbae51343d0449fa60b8b4f392bc.jpg",
  "https://i.pinimg.com/1200x/7a/ea/6f/7aea6fd1a681dbbfc766a9d4e242e674.jpg",
  "https://i.pinimg.com/736x/78/87/ae/7887aeee613ccfd1b9d268329f9909cd.jpg",
  "https://i.pinimg.com/1200x/cc/a3/33/cca333954eeb269bb2a29e3a453b7911.jpg",
  "https://i.pinimg.com/474x/02/73/4f/02734f0fc8b96af66845227aa0be488e.jpg",
  "https://i.pinimg.com/1200x/39/b8/ff/39b8ffdfd42183788dc4c02ba070d4d8.jpg",
  "https://i.pinimg.com/1200x/4c/51/e1/4c51e1c2374abe628213f8065aece516.jpg",
  "https://i.pinimg.com/1200x/77/0d/de/770dde3f789ca6301af65c1159b32986.jpg",
];
