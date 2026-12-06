import sprites from './pokemon.generated.json';

export type PokemonName = keyof typeof sprites;
export const pokemon = sprites;
