/** Bumping this number throws one burst of confetti (see AlbumConfetti). */
export const useConfetti = () => useState('confetti-bursts', () => 0)
