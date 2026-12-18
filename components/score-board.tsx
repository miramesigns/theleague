import Link from 'next/link';

import { AutoRefresh } from '@/components/auto-refresh';
import { WeekPicker } from '@/components/week-picker';
import type { MatchupCard, MatchupTeam, ScoresPageState } from '@/lib/mfl-scores';
import { MatchupSummary } from '@/components/matchup-summary';
import { TeamNameWithRecord, teamNameAriaLabel } from '@/components/team-name-with-record';
import { shortFranchiseLabel } from '@/lib/mfl-trades';

function formatScore(score: number | null): string {
  return score === null ? 'TBD' : score.toFixed(1);
}

function formatCompactScore(score: number | null): string {
  if (score === null) {
    return '–';
  }

  const rounded = Math.round(score * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function matchupLabel(matchup: MatchupCard): string {
  if (matchup.home.status === 'Live' || matchup.away.status === 'Live') {
    return 'Live';
  }

  if (matchup.home.status === 'Scheduled' || matchup.away.status === 'Scheduled') {
    return 'Scheduled';
  }

  return 'Final';
}

function teamBadge(teamStatus: MatchupCard['home']['status']): string {
  if (teamStatus === 'Live') {
    return 'Live';
  }

  if (teamStatus === 'Scheduled') {
    return 'TBD';
  }

  return 'Final';
}

function compactTeamLabel(team: MatchupTeam): string {
  return shortFranchiseLabel({
    name: team.teamName,
    abbrev: team.teamAbbrev,
    id: team.teamId,
    maxLength: 10,
  });
}

function TeamCell({ team }: { team: MatchupCard['home'] }) {
  return (
    <div className="team-card">
      <div className="team-card-head">
        <span className="team-role">{team.isHome ? 'Home' : 'Away'}</span>
        <span className={`tag ${team.status.toLowerCase()}`}>{teamBadge(team.status)}</span>
      </div>
      <TeamNameWithRecord name={team.teamName} record={team.record} />
      <div className="team-score">{formatScore(team.score)}</div>
      <MatchupSummary team={team} showUnavailableChance={team.summary.winChance === null} />
      <div className="team-foot">
        <span className="meta">{team.result ? team.result : team.status === 'Scheduled' ? 'Scheduled matchup' : 'Scored via MFL'}</span>
        <span className="meta">{team.isHome ? 'Home' : 'Away'}</span>
      </div>
    </div>
  );
}

function MiniMatchupRow({
  matchup,
  href,
}: {
  matchup: MatchupCard;
  href: string;
}) {
  const homeLabel = compactTeamLabel(matchup.home);
  const awayLabel = compactTeamLabel(matchup.away);
  const scoreText = `${formatCompactScore(matchup.home.score)} – ${formatCompactScore(matchup.away.score)}`;

  return (
    <Link
      href={href}
      className={`scoreboard-mini-matchup${matchup.isPrimary ? ' primary' : ''}`}
      aria-label={`${homeLabel} ${scoreText} ${awayLabel}`}
    >
      <span className="scoreboard-mini-a">{homeLabel}</span>
      <span className="scoreboard-mini-s">{scoreText}</span>
      <span className="scoreboard-mini-b">{awayLabel}</span>
    </Link>
  );
}

function MiniByeRow({ team }: { team: MatchupTeam }) {
  const label = compactTeamLabel(team);
  return (
    <div className="scoreboard-mini-bye" aria-label={`${label} on bye ${formatCompactScore(team.score)}`}>
      <span className="scoreboard-mini-a">{label}</span>
      <span className="scoreboard-mini-s">{formatCompactScore(team.score)}</span>
      <span className="scoreboard-mini-b">BYE</span>
    </div>
  );
}

function ByeTeamCard({ team, isPrimary }: { team: MatchupTeam; isPrimary: boolean }) {
  return (
    <article className={`panel matchup-card bye-card${isPrimary ? ' primary' : ''}`}>
      <div className="matchup-card-head">
        <div>
          <div className="eyebrow">{isPrimary ? 'My team · On bye' : 'On bye'}</div>
          <div className="small muted">{team.status === 'Live' ? 'Live scoring' : team.status === 'Final' ? 'Final' : 'Scheduled'}</div>
        </div>
        <span className="tag bye">Bye</span>
      </div>
      <div className="bye-team-body">
        <TeamNameWithRecord name={team.teamName} record={team.record} />
        <div className="team-score">{formatScore(team.score)}</div>
        <MatchupSummary team={team} showUnavailableChance />
      </div>
    </article>
  );
}

export function ScoreBoard({
  source,
  message,
  currentWeek,
  selectedWeek,
  availableWeeks,
  matchups,
  byeTeams,
  primaryFranchiseId,
  authRequired,
}: ScoresPageState) {
  const pillLabel =
    source === 'live'
      ? 'Live feed'
      : source === 'results'
        ? 'Results'
        : source === 'schedule'
          ? 'Schedule'
          : authRequired
            ? 'Sign in required'
            : 'Unavailable';

  const weekHrefBase = selectedWeek ?? currentWeek ?? 0;
  const hasWeekPicker = currentWeek !== null && selectedWeek !== null && availableWeeks.length > 0;
  const safeByeTeams = byeTeams ?? [];

  return (
    <section className="grid scores-view">
      <div className="banner scores-banner scoreboard-banner">
        <div className="scoreboard-week-row">
          {hasWeekPicker ? (
            <div className="scoreboard-week-picker">
              <WeekPicker availableWeeks={availableWeeks} currentWeek={currentWeek} selectedWeek={selectedWeek} />
            </div>
          ) : (
            <div className="small muted">{message}</div>
          )}

          <span className={`pill scoreboard-feed-pill${source === 'live' ? ' live' : ''}`}>{pillLabel}</span>
        </div>

        <div className="scores-controls">
          <AutoRefresh />
        </div>

        {matchups.length > 0 || safeByeTeams.length > 0 ? (
          <div className="scoreboard-week-summary" role="list" aria-label="Week matchup summary">
            {matchups.map((matchup, index) => {
              const href = `/scores/week/${weekHrefBase}/matchup/${matchup.hrefFranchiseId}`;
              return (
                <div
                  key={`${matchup.home.teamId}-${matchup.away.teamId}`}
                  role="listitem"
                  className={index % 2 === 0 ? 'scoreboard-week-summary-cell left' : 'scoreboard-week-summary-cell right'}
                >
                  <MiniMatchupRow matchup={matchup} href={href} />
                </div>
              );
            })}
            {safeByeTeams.map((team) => (
              <div key={`bye-${team.teamId}`} role="listitem" className="scoreboard-week-summary-cell bye">
                <MiniByeRow team={team} />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {source === 'error' ? (
        <div className={`banner login-state error`} role="alert">
          <div>
            <div className="small" style={{ fontWeight: 700 }}>
              {authRequired ? 'Sign in required' : 'Scores could not be loaded'}
            </div>
            <div className="small muted">{message}</div>
          </div>
          {authRequired ? (
            <Link className="button primary" href="/?auth=open">
              Sign in
            </Link>
          ) : (
            <Link className="button primary" href={hasWeekPicker ? `/scores?week=${selectedWeek}` : '/scores'}>
              Refresh
            </Link>
          )}
        </div>
      ) : null}

      {matchups.length > 0 ? (
        <div className="matchup-list">
          {matchups.map((matchup, index) => {
            const label = matchup.isPrimary ? 'My matchup' : `Matchup ${index + 1}`;
            const href = `/scores/week/${weekHrefBase}/matchup/${matchup.hrefFranchiseId}`;
            const homeLabel = teamNameAriaLabel(matchup.home.teamName, matchup.home.record);
            const awayLabel = teamNameAriaLabel(matchup.away.teamName, matchup.away.record);

            return (
              <Link
                key={`${matchup.home.teamId}-${matchup.away.teamId}`}
                href={href}
                className={`matchup-link${matchup.isPrimary ? ' primary' : ''}`}
                aria-label={`${label} ${homeLabel} vs ${awayLabel}`}
              >
                <article className={`panel matchup-card${matchup.isPrimary ? ' primary' : ''}`}>
                  <div className="matchup-card-head">
                    <div>
                      <div className="eyebrow">{label}</div>
                      <div className="small muted">{matchupLabel(matchup)}</div>
                    </div>
                    <span className={`tag ${matchupLabel(matchup).toLowerCase()}`}>{matchupLabel(matchup)}</span>
                  </div>

                  <div className="matchup-grid">
                    <TeamCell team={matchup.home} />
                    <TeamCell team={matchup.away} />
                  </div>

                  {matchup.isPrimary && primaryFranchiseId ? (
                    <div className="small muted">Highlighted for franchise {primaryFranchiseId}</div>
                  ) : null}
                </article>
              </Link>
            );
          })}
        </div>
      ) : null}

      {safeByeTeams.length > 0 ? (
        <div className="bye-list" aria-label="Teams on bye">
          <div className="bye-list-heading">
            <div className="eyebrow">On bye</div>
            <div className="small muted">Playoff bye week — scoring still updates from MFL</div>
          </div>
          {safeByeTeams.map((team) => (
            <ByeTeamCard
              key={team.teamId}
              team={team}
              isPrimary={Boolean(primaryFranchiseId && team.teamId === primaryFranchiseId)}
            />
          ))}
        </div>
      ) : null}

      {source !== 'error' && matchups.length === 0 && safeByeTeams.length === 0 ? (
        <div className="banner login-state" role="status">
          <div>
            <div className="small" style={{ fontWeight: 700 }}>No matchups posted yet</div>
            <div className="small muted">{message || 'Check back once MFL publishes this week’s slate.'}</div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
