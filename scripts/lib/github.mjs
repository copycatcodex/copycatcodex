import { USER, TOKEN, TZ } from "./config.mjs";
import { todayStr } from "./util.mjs";

// * GitHub API
// · Read data from the GitHub GraphQL API (throws on errors)
async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json));
  return json.data;
}

// · Profile stats, paginating all owned repos to sum stars
export async function fetchStats() {
  const year = Number(todayStr().slice(0, 4));
  const q = `query($login:String!,$after:String,$from:DateTime!){ user(login:$login){
    createdAt followers{totalCount} pullRequests{totalCount} issues{totalCount}
    contributionsCollection(from:$from){ totalCommitContributions restrictedContributionsCount totalPullRequestReviewContributions }
    repositoriesContributedTo(first:1, contributionTypes:[COMMIT,ISSUE,PULL_REQUEST,REPOSITORY]){ totalCount }
    repositories(first:100, after:$after, ownerAffiliations:OWNER, isFork:false){
      nodes{ stargazerCount } pageInfo{ hasNextPage endCursor } } } }`;
  let after = null, stars = 0, u;
  do {
    const { user } = await gql(q, { login: USER, after, from: `${year}-01-01T00:00:00Z` });
    if (!user) throw new Error(`User ${USER} tidak ditemukan`);
    u ??= user;
    stars += user.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);
    after = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
  } while (after);
  const cc = u.contributionsCollection;
  return {
    year, stars, createdAt: u.createdAt,
    // · restricted = private contributions (only counted when using a PAT)
    commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
    reviews: cc.totalPullRequestReviewContributions,
    prs: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    contributedTo: u.repositoriesContributedTo.totalCount,
    followers: u.followers.totalCount,
  };
}

// · Daily contribution counts, year by year from the account creation date
export async function fetchCalendar(createdAt) {
  const q = `query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){
    contributionsCollection(from:$from,to:$to){ contributionCalendar{ weeks{ contributionDays{ date contributionCount } } } } } }`;
  const now = new Date();
  const days = new Map();
  for (let y = new Date(createdAt).getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const from = new Date(Math.max(Date.UTC(y, 0, 1), Date.parse(createdAt)));
    const to = new Date(Math.min(Date.UTC(y, 11, 31, 23, 59, 59), now.getTime()));
    const { user } = await gql(q, { login: USER, from: from.toISOString(), to: to.toISOString() });
    for (const w of user.contributionsCollection.contributionCalendar.weeks)
      for (const d of w.contributionDays) days.set(d.date, d.contributionCount);
  }
  const today = todayStr();
  return [...days].filter(([d]) => d <= today).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, count]) => ({ date, count }));
}

// · Current and longest streak from the daily contribution list
export function computeStreaks(days, today) {
  let longest = { len: 0 }, run = { len: 0 };
  for (const d of days) {
    if (d.count > 0) {
      if (!run.len) run.start = d.date;
      run.len++; run.end = d.date;
      if (run.len > longest.len) longest = { ...run };
    } else run = { len: 0 };
  }
  let i = days.length - 1;
  if (i >= 0 && days[i].date === today && days[i].count === 0) i--; // no commit yet today != streak broken
  const current = { len: 0 };
  while (i >= 0 && days[i].count > 0) {
    current.len++; current.start = days[i].date; current.end ??= days[i].date; i--;
  }
  return { current, longest };
}

// · rank formula like github-readme-stats
export function calcRank({ commits, prs, issues, reviews, stars, followers }) {
  const ex = (x) => 1 - 2 ** -x, ln = (x) => x / (1 + x);
  const score = (2 * ex(commits / 250) + 3 * ex(prs / 50) + 1 * ex(issues / 25) +
    1 * ex(reviews / 2) + 4 * ln(stars / 50) + 1 * ln(followers / 10)) / 12;
  const pct = (1 - score) * 100;
  const T = [1, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100];
  const L = ["S", "A+", "A", "A-", "B+", "B", "B-", "C+", "C"];
  return { level: L[T.findIndex((t) => pct <= t)], pct };
}

