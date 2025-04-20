export const getCategoryColor = (category: string, status: string) => {
  if (status === 'locked') return { main: '#e5e5e5', border: '#b7b7b7' };

  switch (category) {
    case 'nature':
      return { main: '#66ca95', border: '#56ba85' };
    case 'self':
      return { main: '#d46294', border: '#c45284' };
    case 'others':
      return { main: '#4771b7', border: '#3661a7' };
    case 'final':
      return { main: '#ffd700', border: '#daa520' };
    default:
      return { main: '#66ca95', border: '#56ba85' };
  }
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