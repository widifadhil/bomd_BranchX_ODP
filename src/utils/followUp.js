export const MOCK_CURRENT_DATE = '2026-06-16';

export const getFollowUpStatus = (opportunity) => {
  if (!opportunity.activityLog || opportunity.activityLog.length === 0) {
    return { status: 'Critical', days: 'No Activity' };
  }

  const sortedLogs = [...opportunity.activityLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const lastDate = new Date(sortedLogs[0].date).getTime();
  const diffTime = new Date(MOCK_CURRENT_DATE).getTime() - lastDate;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays >= 14) return { status: 'Critical', days: diffDays };
  if (diffDays >= 7) return { status: 'Warning', days: diffDays };
  return { status: 'Active', days: diffDays };
};

export const getFollowUpColor = (status) => {
  switch (status) {
    case 'Critical': return 'var(--status-warning)';
    case 'Warning': return '#F5B400';
    case 'Active': return '#10B981';
    default: return '#10B981';
  }
};


