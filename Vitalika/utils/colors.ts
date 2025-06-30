export const getCategoryColor = (category: string, status: string, index: number) => {
  if (status === 'locked') return { main: '#e5e5e5', border: '#b7b7b7' };

  const colorCycle = [
    { main: '#66ca95', border: '#56ba85' }, 
    { main: '#4771b7', border: '#3661a7' }, 
    { main: '#d46294', border: '#c45284' }, 
  ]
  return colorCycle[index % colorCycle.length];
};

export const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case 'Muy fácil':
      return '#66ca95';
    case 'Fácil':
      return '#4771b7';
    case 'Intermedio':
      return '#d46294';
    default:
      return '#666666';
  }
};