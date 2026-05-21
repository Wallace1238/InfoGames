// components/types/game.ts
export type IgdbGame = {
  id:                  number;
  name:                string;
  cover?:              { url: string };
  screenshots?:        { url: string }[];
  genres?:             { name: string }[];
  rating?:             number;
  rating_count?:       number;
  hypes?:              number;
  follows?:            number;
  summary?:            string;
  first_release_date?: number;
  involved_companies?: { company: { name: string }; developer: boolean }[];
  url?:                string;
};

export type GameDestaque = {
  id:         number;
  name:       string;
  cover:      string | null;
  screenshot: string | null;
  genre:      string;
  rating:     number;
  igdbUrl:    string;
};

export type GamePopular = {
  id:          number;
  name:        string;
  cover:       string | null;
  screenshot:  string | null;
  genre:       string;
  rating:      number;
  ratingCount: number;
  summary:     string;
  igdbUrl:     string;
};

export type GameTendencia = {
  id:      number;
  name:    string;
  cover:   string | null;
  hypes:   number;
  genre:   string;
  rating:  number;
  igdbUrl: string;
};

export type GameLancamento = {
  id:        number;
  name:      string;
  cover:     string | null;
  released:  string;
  rating:    number;
  genre:     string;
  developer: string;
  igdbUrl:   string;
};

export type Giveaway = {
  id:                number;
  title:             string;
  worth:             string;
  image:             string;
  open_giveaway_url: string;
  platforms:         string;
};