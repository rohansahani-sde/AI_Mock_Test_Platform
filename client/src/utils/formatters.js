export function formatDifficulty(difficulty) {
  if (!difficulty) return 'Standard';
  const norm = String(difficulty).trim().toUpperCase();
  const map = {
    EASY: 'Easy',
    MEDIUM: 'Medium',
    HARD: 'Hard',
  };
  return map[norm] || norm.charAt(0) + norm.slice(1).toLowerCase();
}

export function formatMode(mode) {
  if (!mode) return 'MCQ';
  const norm = String(mode).trim().toUpperCase();
  const map = {
    MCQ: 'MCQ',
    DSA: 'DSA',
    MCQ_DSA: 'MCQ + DSA',
  };
  return map[norm] || norm.replace(/_/g, ' + ');
}

export function formatAssessmentTitle(role, difficulty) {
  const safeRole = role?.trim() || 'Assessment';
  const diffLabel = formatDifficulty(difficulty);
  return `${safeRole} - ${diffLabel}`;
}

export function formatScore(score, totalScore, percentage, evaluationStatus) {
  if (evaluationStatus === 'not_evaluated') {
    return {
      label: 'Not evaluated',
      pointsLabel: '--',
      percentage: null,
      band: 'neutral',
    };
  }
  if (percentage === null || percentage === undefined) {
    return {
      label: '--',
      pointsLabel: '--',
      percentage: null,
      band: 'neutral',
    };
  }
  const pct = Math.max(0, Math.min(100, Math.round(percentage)));
  let band = 'green';
  if (pct < 40) band = 'red';
  else if (pct <= 70) band = 'amber';

  return {
    label: `${pct}%`,
    pointsLabel: `${score ?? 0}/${totalScore ?? 0}`,
    percentage: pct,
    band,
  };
}

export function formatRelativeDate(dateInput) {
  if (!dateInput) return { relative: '--', absolute: '' };
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return { relative: '--', absolute: '' };

  const absolute = date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return { relative: 'Just now', absolute };
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return { relative: `${diffMinutes}m ago`, absolute };
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return { relative: `${diffHours}h ago`, absolute };
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return { relative: 'Yesterday', absolute };
  if (diffDays < 30) return { relative: `${diffDays}d ago`, absolute };

  return {
    relative: date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    absolute,
  };
}

export function resolveAssessmentStatus(item) {
  if (!item) return 'not_evaluated';
  if (item.status === 'SUBMITTED') {
    return item.evaluationStatus === 'not_evaluated' ? 'not_evaluated' : 'completed';
  }
  if (item.status === 'IN_PROGRESS') {
    if (item.expiresAt && new Date(item.expiresAt).getTime() < Date.now()) {
      return 'abandoned';
    }
    return 'in_progress';
  }
  if (item.status === 'CREATED') {
    const ageHours = item.createdAt
      ? (Date.now() - new Date(item.createdAt).getTime()) / 3600000
      : 0;
    return ageHours > 24 ? 'abandoned' : 'in_progress';
  }
  return 'abandoned';
}

export function getMinutesRemaining(item) {
  if (!item) return null;
  if (item.expiresAt) {
    const mins = Math.ceil((new Date(item.expiresAt).getTime() - Date.now()) / 60000);
    return Math.max(1, mins);
  }
  return item.durationMinutes || null;
}
