// The full directory exceeds the hourly REST allowance of a single Actions
// token. Read commit and participant histories in small GraphQL batches and
// leave REST for releases (which include installer assets on the same page).
const literal = JSON.stringify;
const SHA = /^[a-f0-9]{40}$/;
const repository = (tool) => {
  const [owner, name] = tool.repository.split('/');
  return `repository(owner:${literal(owner)}, name:${literal(name)})`;
};

async function queryBatch(jobs, options) {
  const query =
    '{' + jobs.map((job, i) => `r${i}: ${repository(job.tool)} { ${job.fields()} }`).join('\n') + '}';
  const response = await options.fetcher('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Sheepdog-directory'
    },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(60000)
  });
  if (!response.ok) throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  const { data, errors = [] } = await response.json();
  if (!data || errors.some((error) => !error.path)) throw new Error('GitHub GraphQL request failed');
  return jobs.map((job, i) => {
    const key = 'r' + i;
    const problems = errors.filter((error) => error.path[0] === key);
    if (problems.length) {
      // Only a definitive missing repository or pinned file is evidence of
      // unavailable source. Permission, timeout and server errors are retried
      // on later refreshes without turning a whole batch into missing projects.
      if (job.lookup && problems.every((e) => e.type === 'NOT_FOUND')) return { unavailable: true };
      return { error: 'GitHub could not read this repository' };
    }
    return data[key] || { error: 'Incomplete GitHub response' };
  });
}

// Reduce the batch on timeouts. Isolate a failing repository so that adjacent
// projects can still be checked.
async function query(jobs, options) {
  try {
    return await queryBatch(jobs, options);
  } catch (error) {
    if (jobs.length > 1 && (error.name === 'TimeoutError' || /HTTP 50[234]/.test(error.message))) {
      const mid = Math.floor(jobs.length / 2);
      return [...(await query(jobs.slice(0, mid), options)), ...(await query(jobs.slice(mid), options))];
    }
    return jobs.map(() => ({ error: error.message }));
  }
}

export async function inspectRepositories(tools, options) {
  const result = new Map();
  for (let offset = 0; offset < tools.length; offset += 10) {
    const jobs = tools.slice(offset, offset + 10).map((tool) => {
      const proof = Object.values(tool.capabilities).flat()[0].evidence[0];
      const pin = tool.audit.commit + ':' + proof.path;
      return {
        tool,
        lookup: true,
        fields: () => `isPrivate isDisabled stargazerCount forkCount createdAt
          source:object(expression:${literal(pin)}) { ... on Blob { byteSize } }
          defaultBranchRef { target { ... on Commit { oid committedDate } } }`
      };
    });
    const data = await query(jobs, options);
    for (const [i, { tool }] of jobs.entries()) {
      const repo = data[i];
      const tip = repo.defaultBranchRef?.target;
      if (repo.error) {
        result.set(tool.id, { error: repo.error });
      } else if (
        repo.unavailable ||
        repo.isPrivate ||
        repo.isDisabled ||
        repo.source === null ||
        repo.source?.byteSize === 0 ||
        repo.defaultBranchRef === null
      ) {
        result.set(tool.id, { unavailable: true });
      } else if (
        repo.isPrivate !== false ||
        repo.isDisabled !== false ||
        !(repo.source?.byteSize > 0) ||
        !SHA.test(tip?.oid) ||
        !Number.isFinite(Date.parse(tip?.committedDate)) ||
        !Number.isSafeInteger(repo.stargazerCount) ||
        !Number.isSafeInteger(repo.forkCount) ||
        !Number.isFinite(Date.parse(repo.createdAt))
      ) {
        result.set(tool.id, { error: 'Incomplete GitHub repository metadata' });
      } else {
        result.set(tool.id, {
          stars: repo.stargazerCount,
          forks: repo.forkCount,
          created: repo.createdAt,
          head: tip.oid,
          commit: tip.committedDate
        });
      }
    }
  }
  return result;
}

function historyJob(tool, type, since, until) {
  return {
    tool,
    type,
    cursor: null,
    pages: 0,
    fields() {
      const page = 'first:100' + (this.cursor ? ',after:' + literal(this.cursor) : '');
      const info = 'pageInfo { hasNextPage endCursor }';
      if (type === 'commits') {
        return `object(oid:${literal(tool.metrics.head)}) { ... on Commit {
          records:history(${page},since:${literal(since)},until:${literal(until)}) {
            ${info} nodes { oid committedDate author { user { __typename id login } } }
          }
        } }`;
      }
      return `records:${type}(${page}, orderBy:{field:CREATED_AT,direction:DESC}) {
        ${info} nodes { createdAt author { __typename login ... on User { id } } }
      }`;
    }
  };
}

function account(actor) {
  return actor && { type: actor.__typename, id: actor.id, login: actor.login };
}

function appendPage(job, data, result, since) {
  if (data.error) throw new Error(data.error);
  const commits = job.type === 'commits';
  const page = commits ? data.object?.records : data.records;
  if (!Array.isArray(page?.nodes) || typeof page.pageInfo?.hasNextPage !== 'boolean')
    throw new Error('Incomplete GitHub history');
  for (const row of page.nodes) {
    if (commits) {
      result.commits.push({
        sha: row.oid,
        commit: { committer: { date: row.committedDate } },
        author: account(row.author?.user)
      });
    } else {
      if (row.createdAt < since) return false;
      result.issues.push({ created_at: row.createdAt, user: account(row.author) });
    }
  }
  if (!page.pageInfo.hasNextPage) return false;
  const next = page.pageInfo.endCursor;
  if (!next || next === job.cursor || ++job.pages >= 1000) throw new Error('Invalid GitHub pagination');
  job.cursor = next;
  return true;
}

export async function readHistories(tools, window, options) {
  const since = window.start + 'T00:00:00Z',
    until = window.end + 'T23:59:59Z';
  const results = new Map(tools.map((tool) => [tool.id, { commits: [], issues: [] }]));
  // Start the busiest projects first. Each connection follows its own opaque
  // cursor and shares a request with up to four other outstanding connections.
  const volume = (t) => {
    const a = t.metrics.activity;
    return a ? a.commits + a.openers + 10 * a.releases : 0;
  };
  const jobs = tools
    .toSorted((a, b) => volume(b) - volume(a))
    .flatMap((t) => ['commits', 'issues', 'pullRequests'].map((type) => historyJob(t, type, since, until)));
  while (jobs.length) {
    const batch = jobs.splice(0, 5).filter((job) => !results.get(job.tool.id).error);
    if (!batch.length) continue;
    const data = await query(batch, options);
    for (const [i, job] of batch.entries()) {
      const result = results.get(job.tool.id);
      try {
        if (appendPage(job, data[i], result, since)) jobs.unshift(job);
      } catch (error) {
        result.error = error.message;
      }
    }
  }
  return results;
}
