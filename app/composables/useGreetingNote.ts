/** Whether Stephen's greeting note is showing; shared so the control center can reopen it. */
export const useGreetingNote = () => useState('greeting-note-open', () => false)
