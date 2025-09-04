export const generateBracket = (placeholderIds, tournamentId, isPlaceholder = false) => {
  const shuffled = [...placeholderIds].sort(() => 0.5 - Math.random());
  const newMatches = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    const p1 = shuffled[i];
    const p2 = shuffled[i + 1] || null;
    
    const matchData = {
      tournament_id: tournamentId,
      round: 1,
      match_number: i / 2 + 1,
      participant1_id: isPlaceholder ? null : p1,
      participant2_id: isPlaceholder ? null : p2,
      status: 'pending',
      metadata: {}
    };

    if (isPlaceholder) {
        matchData.metadata.p1_placeholder = p1;
        matchData.metadata.p2_placeholder = p2;
    }
    
    newMatches.push(matchData);
  }
  return newMatches;
};

export const generateGroups = (placeholderIds, tournamentId, groupSize, isPlaceholder = false) => {
  const shuffled = [...placeholderIds].sort(() => 0.5 - Math.random());
  const groups = [];
  for (let i = 0; i < shuffled.length; i += groupSize) {
    groups.push(shuffled.slice(i, i + groupSize));
  }

  const newMatches = [];
  groups.forEach((group, groupIndex) => {
    const groupName = `Grupo ${String.fromCharCode(65 + groupIndex)}`;
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const p1 = group[i];
        const p2 = group[j];
        
        const matchData = {
          tournament_id: tournamentId,
          round: 0, 
          match_number: newMatches.length + 1,
          participant1_id: isPlaceholder ? null : p1,
          participant2_id: isPlaceholder ? null : p2,
          status: 'pending',
          metadata: { group: groupName }
        };

        if (isPlaceholder) {
            matchData.metadata.p1_placeholder = p1;
            matchData.metadata.p2_placeholder = p2;
        }

        newMatches.push(matchData);
      }
    }
  });
  return newMatches;
};