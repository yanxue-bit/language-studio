export interface LearnerProfile {
  avatar: string
  koreanName: string
  favoriteKpop: string
  favoriteDrama: string
  favoriteFood: string
}

export const avatarChoices = ['🦊', '🐰', '🐻', '🐯', '🐨', '🐸', '🐧', '🦄', '🌙', '🍀', '🎧', '📚']

export function createLearnerProfile(koreanName: string): LearnerProfile {
  return {
    avatar: avatarChoices[Math.floor(Math.random() * avatarChoices.length)],
    koreanName,
    favoriteKpop: '',
    favoriteDrama: '',
    favoriteFood: '',
  }
}
