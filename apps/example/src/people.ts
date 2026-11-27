export interface Person {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
}

/** Fake but stable people, with real portraits so lists and feeds read like a product. */
export const people: Record<string, Person> = {
  ada: { id: 'ada', name: 'Ada Lovelace', email: 'ada@example.com', role: 'Owner', avatar: '/avatars/p12.jpg' },
  grace: {
    id: 'grace',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    role: 'Engineering',
    avatar: '/avatars/p5.jpg',
  },
  linus: {
    id: 'linus',
    name: 'Linus Jensen',
    email: 'linus@example.com',
    role: 'Engineering',
    avatar: '/avatars/p9.jpg',
  },
  emily: {
    id: 'emily',
    name: 'Emily Adams',
    email: 'emily.adams@example.com',
    role: 'Design',
    avatar: '/avatars/p47.jpg',
  },
  susan: { id: 'susan', name: 'Susan Kare', email: 'susan@example.com', role: 'Design', avatar: '/avatars/p32.jpg' },
  danilo: {
    id: 'danilo',
    name: 'Danilo Ferreira',
    email: 'danilo@example.com',
    role: 'Finance',
    avatar: '/avatars/p26.jpg',
  },
};

export const byName = (name: string): Person =>
  Object.values(people).find((person) => person.name.startsWith(name)) ?? people.ada!;
