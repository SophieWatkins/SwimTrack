import { get, post, del } from './client';

export const listSavedCards = () => get('/saved-cards');
export const addSavedCard = (data) => post('/saved-cards', data);
export const removeSavedCard = (cardId) => del(`/saved-cards/${cardId}`);
