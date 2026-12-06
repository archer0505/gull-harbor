// main.js — boots the game and honours the ?shot= presets the maker uses for screenshots.

import { createGame } from './engine.js';

const canvas = document.getElementById('game');
const game = createGame(canvas);

const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'start' || shot === 'play' || shot === 'end') game.applyShot(shot);
