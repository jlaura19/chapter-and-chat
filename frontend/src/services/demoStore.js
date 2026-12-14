const STORAGE_KEY = 'CHAPTER_CHAT_BROWSER_DEMO_V1'
const PREVIEW_USER = { id: 1, username: 'you', avatarUrl: '/demo/avatars/reader.svg' }
const timestamp = () => new Date().toISOString()
const daysFromNow = (days) => new Date(Date.now() + days * 86400000).toISOString()
const ALICE_BOOK_TITLE = 'Alice in Neverland: A Mixed Fairytale Retelling (Mirror Islands)'
const ADDITIONAL_BOOKS = [
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', genre: 'Classic fiction', readingStatus: 'Completed', rating: 5, cover: 'reading-classics.svg', ownerId: 1 },
  { title: 'The Literature Book: Big Ideas Simply Explained', author: 'DK', genre: 'Literary criticism', readingStatus: 'To Read', rating: 0, cover: 'literary-ideas.svg', ownerId: 2 },
  { title: 'The Blue Wings', author: 'Jef Aerts', genre: 'Children’s fiction', readingStatus: 'Reading', rating: 4, cover: 'blue-wings.svg', ownerId: 3 },
  { title: 'The Complete ElfQuest, Volume One', author: 'Wendy Pini and Richard Pini', genre: 'Fantasy graphic novel', readingStatus: 'To Read', rating: 0, cover: 'elfquest.svg', ownerId: 4 },
  { title: ALICE_BOOK_TITLE, author: 'Jeni Conrad', genre: 'Fantasy', readingStatus: 'Reading', rating: 4, cover: 'mirror-islands.svg', ownerId: 1 },
  { title: 'Things We Never Got Over', author: 'Lucy Score', genre: 'Romance', readingStatus: 'Completed', rating: 5, cover: 'knockemout.svg', ownerId: 5 },
  { title: 'The Unspoken Library', author: 'Unknown author', genre: 'Fantasy', readingStatus: 'To Read', rating: 0, cover: 'unspoken-library.svg', ownerId: 6 },
  { title: 'The Vector', author: 'Kai Sullivan', genre: 'Science fiction thriller', readingStatus: 'Reading', rating: 4, cover: 'the-vector.svg', ownerId: 7 },
  { title: 'Unfelt', author: 'Unlisted', genre: 'Literary fiction', readingStatus: 'To Read', rating: 0, cover: 'unfelt.svg', ownerId: 8 },
]

function additionalBooks(users, firstId) {
  return ADDITIONAL_BOOKS.map((book, index) => ({
    id: firstId + index,
    title: book.title,
    author: book.author,
    genre: book.genre,
    readingStatus: book.readingStatus,
    rating: book.rating,
    reviewNotes: '',
    coverImageUrl: `/demo/covers/${book.cover}`,
    ownerId: book.ownerId,
    ownerUsername: users.find((user) => user.id === book.ownerId).username,
    createdAt: timestamp(),
  }))
}

function createInitialState() {
  const users = [
    PREVIEW_USER,
    { id: 2, username: 'amina', avatarUrl: '/demo/avatars/amina.svg' },
    { id: 3, username: 'kimani', avatarUrl: '/demo/avatars/kimani.svg' },
    { id: 4, username: 'zuri', avatarUrl: '/demo/avatars/zuri.svg' },
    { id: 5, username: 'brian', avatarUrl: '/demo/avatars/brian.svg' },
    { id: 6, username: 'wanjiku', avatarUrl: '/demo/avatars/wanjiku.svg' },
    { id: 7, username: 'owen', avatarUrl: '/demo/avatars/owen.svg' },
    { id: 8, username: 'leah', avatarUrl: '/demo/avatars/leah.svg' },
  ]
  const books = [
    ['The Map of Quiet Shores', 'Nia Wekesa', 'Literary fiction', 'Reading', 4, 'A story about the places we carry with us.', 'jacaranda.svg', 1],
    ['Lanterns at Dawn', 'M. A. Kamau', 'Mystery', 'To Read', 0, '', 'lanterns.svg', 2],
    ['The Last Library Garden', 'T. N. Barasa', 'Fantasy', 'Completed', 5, 'A warm, imaginative story with a satisfying ending.', 'library-garden.svg', 3],
    ['Orbit of the Acacia', 'T. K. Muriithi', 'Science fiction', 'Reading', 4, '', 'orbit-acacia.svg', 3],
    ['The Gilded Key', 'A. K. Njoroge', 'Historical mystery', 'Reading', 4, '', 'gilded-key.svg', 5],
    ['Moss & Moonlight', 'P. W. Kariuki', 'Fantasy', 'To Read', 0, '', 'moss-moonlight.svg', 6],
    ['Borrowed Light', 'Leah A. Wambui', 'Poetry', 'Reading', 4, '', 'borrowed-light.svg', 8],
    ['Under the Jacaranda', 'S. M. Mwangi', 'Coming-of-age', 'Completed', 4, '', 'jacaranda.svg', 2],
    ['The Glass Orchard', 'E. N. Barasa', 'Thriller', 'Reading', 0, '', 'glass-orchard.svg', 3],
    ['A Season of Small Wonders', 'Miriam Otieno', 'Contemporary fiction', 'To Read', 0, '', 'library-garden.svg', 2],
    ['Field Notes from the Rift', 'Owen M. Kibet', 'Nature writing', 'Completed', 5, '', 'moss-moonlight.svg', 7],
    ['The Shape of Tomorrow', 'N. K. Achieng', 'Speculative fiction', 'To Read', 0, '', 'orbit-acacia.svg', 1],
  ].map(([title, author, genre, readingStatus, rating, reviewNotes, cover, ownerId], index) => ({
    id: index + 1,
    title,
    author,
    genre,
    readingStatus,
    rating,
    reviewNotes,
    coverImageUrl: `/demo/covers/${cover}`,
    ownerId,
    ownerUsername: users.find((user) => user.id === ownerId).username,
    createdAt: timestamp(),
  }))
  const allBooks = [...books, ...additionalBooks(users, books.length + 1)]
  const clubs = [
    {
      id: 1, name: 'Stories Across Nairobi',
      description: 'A friendly circle for thoughtful reads, lively questions, and good conversation.',
      privacy: 'public', currentReadTitle: 'The Map of Quiet Shores', currentReadAuthor: 'Nia Wekesa',
      currentReadPages: 280, members: [{ userId: 1, role: 'owner' }, { userId: 2, role: 'member' }, { userId: 3, role: 'member' }],
    },
    {
      id: 2, name: 'The Curious Readers’ Corner',
      description: 'Mystery, speculative fiction, and the occasional unexpected favourite.',
      privacy: 'public', currentReadTitle: 'Lanterns at Dawn', currentReadAuthor: 'M. A. Kamau',
      currentReadPages: 316, members: [{ userId: 2, role: 'owner' }, { userId: 1, role: 'member' }],
    },
    {
      id: 3, name: 'Midnight Mystery Society',
      description: 'Clues, red herrings, and theories that change by the final chapter.',
      privacy: 'public', currentReadTitle: 'The Gilded Key', currentReadAuthor: 'A. K. Njoroge',
      currentReadPages: 342, members: [{ userId: 4, role: 'owner' }, { userId: 1, role: 'member' }, { userId: 2, role: 'member' }, { userId: 5, role: 'member' }],
    },
    {
      id: 4, name: 'Speculative Story Lab',
      description: 'A curious group exploring possible futures and impossible worlds.',
      privacy: 'public', currentReadTitle: 'Orbit of the Acacia', currentReadAuthor: 'T. K. Muriithi',
      currentReadPages: 290, members: [{ userId: 3, role: 'owner' }, { userId: 1, role: 'member' }, { userId: 7, role: 'member' }, { userId: 6, role: 'member' }],
    },
    {
      id: 5, name: 'Poetry & Pages',
      description: 'Short poems, long conversations, and room for every interpretation.',
      privacy: 'public', currentReadTitle: 'Borrowed Light', currentReadAuthor: 'Leah A. Wambui',
      currentReadPages: 148, members: [{ userId: 8, role: 'owner' }, { userId: 1, role: 'member' }, { userId: 2, role: 'member' }, { userId: 6, role: 'member' }],
    },
  ]
  const boards = [
    { id: 1, clubId: 1, title: 'First impressions', prompt: 'Which detail pulled you into the story?', kind: 'thread' },
    { id: 2, clubId: 1, title: 'Chapter check-in', prompt: 'Share a favourite line or moment.', kind: 'chat' },
    { id: 3, clubId: 2, title: 'Clues and theories', prompt: 'What do you think is really happening?', kind: 'thread' },
    { id: 4, clubId: 3, title: 'The clue board', prompt: 'Which detail do you think matters most?', kind: 'thread' },
    { id: 5, clubId: 3, title: 'Chapter 8 reactions', prompt: 'No spoilers beyond chapter 8, please.', kind: 'chat' },
    { id: 6, clubId: 4, title: 'Future worlds', prompt: 'Would you want to live in this version of tomorrow?', kind: 'thread' },
    { id: 7, clubId: 5, title: 'A line to keep', prompt: 'Share a favourite line from this week’s reading.', kind: 'thread' },
  ]
  const messages = [
    { id: 1, boardId: 1, authorId: 2, body: 'The opening image of the shoreline set the mood immediately.' },
    { id: 2, boardId: 1, authorId: 3, body: 'I like how every character remembers the same place differently.' },
    { id: 3, boardId: 3, authorId: 1, body: 'The missing journal feels important, but I am not sure why yet.' },
    { id: 4, boardId: 4, authorId: 5, body: 'The key’s engraving matches the symbol in the first chapter.' },
    { id: 5, boardId: 4, authorId: 4, body: 'Good catch. I noticed the same symbol on the old map.' },
    { id: 6, boardId: 6, authorId: 7, body: 'The floating gardens are my favourite part of the setting.' },
    { id: 7, boardId: 7, authorId: 2, body: 'I keep coming back to the image of light through rain.' },
  ].map((message) => ({
    ...message,
    authorUsername: users.find((user) => user.id === message.authorId).username,
    createdAt: timestamp(),
  }))
  const events = [
    { id: 1, clubId: 1, title: 'Saturday chapter circle', description: 'A relaxed check-in about the first half of our current read.', location: 'Community reading room', meetLink: '', startsAt: daysFromNow(4), rsvps: [{ userId: 2, response: 'yes' }] },
    { id: 2, clubId: 3, title: 'Mystery night: bring a theory', description: 'A friendly spoiler-safe discussion of the latest chapters.', location: 'Online reading room', meetLink: '', startsAt: daysFromNow(2), rsvps: [{ userId: 1, response: 'yes' }, { userId: 2, response: 'maybe' }] },
    { id: 3, clubId: 4, title: 'Future worlds roundtable', description: 'Share one idea from the book you would bring into real life.', location: 'Community library', meetLink: '', startsAt: daysFromNow(5), rsvps: [{ userId: 1, response: 'yes' }, { userId: 7, response: 'yes' }] },
  ]
  const nominations = [
    { id: 1, clubId: 1, title: 'The Paper Moon Archive', author: 'L. A. Mwangi', votesBy: [2] },
    { id: 2, clubId: 3, title: 'The Clockmaker’s Riddle', author: 'A. N. Kariuki', votesBy: [1, 2] },
    { id: 3, clubId: 3, title: 'Paper City', author: 'R. W. Maina', votesBy: [] },
    { id: 4, clubId: 4, title: 'A Map of Other Suns', author: 'J. K. Naliaka', votesBy: [1] },
    { id: 5, clubId: 5, title: 'Small Hours', author: 'M. A. Wekesa', votesBy: [6] },
  ]
  return {
    profile: { ...PREVIEW_USER },
    users,
    books: allBooks,
    clubs,
    boards,
    messages,
    progress: [
      { clubId: 1, userId: 1, page: 84, chapter: 'Chapter 6' },
      { clubId: 1, userId: 2, page: 62, chapter: 'Chapter 4' },
      { clubId: 1, userId: 3, page: 91, chapter: 'Chapter 7' },
      { clubId: 3, userId: 1, page: 126, chapter: 'Chapter 8' },
      { clubId: 4, userId: 1, page: 73, chapter: 'Chapter 5' },
    ],
    events,
    nominations,
    reviews: [
      { id: 1, bookId: 1, reviewerId: 2, rating: 4, readingStatus: 'Reading', comment: 'Quietly absorbing, with lovely details to discuss.', upvotes: 2 },
      { id: 2, bookId: 3, reviewerId: 1, rating: 5, readingStatus: 'Completed', comment: 'A warm, imaginative story with a satisfying ending.', upvotes: 4 },
      { id: 3, bookId: 4, reviewerId: 1, rating: 5, readingStatus: 'Reading', comment: 'Big ideas, but the friendships keep the story grounded.', upvotes: 1 },
      { id: 4, bookId: 5, reviewerId: 1, rating: 4, readingStatus: 'Reading', comment: 'The clues are fair, and the setting is beautifully detailed.', upvotes: 3 },
      { id: 5, bookId: 7, reviewerId: 1, rating: 5, readingStatus: 'Reading', comment: 'Compact poems that reward a second reading.', upvotes: 2 },
    ].map((review) => {
      const reviewer = users.find((user) => user.id === review.reviewerId)
      return { ...review, reviewerUsername: reviewer.username, reviewerAvatarUrl: reviewer.avatarUrl, upvotedBy: [], createdAt: timestamp() }
    }),
    journal: [
      { id: 1, kind: 'note', bookTitle: books[0].title, page: 42, body: 'The shoreline seems to change whenever the narrator remembers home.', createdAt: timestamp() },
      { id: 2, kind: 'quote', bookTitle: books[3].title, page: 113, body: 'Every horizon is a question we have not learned to ask.', createdAt: timestamp() },
    ],
    notifications: [
      { id: 1, clubId: 3, kind: 'event', message: 'Mystery night is coming up in two days.', read: false, createdAt: timestamp() },
      { id: 2, clubId: 4, kind: 'announcement', message: 'The next speculative story discussion is open.', read: false, createdAt: timestamp() },
    ],
    nextIds: { book: 22, club: 6, board: 8, message: 8, event: 4, nomination: 6, review: 6, journal: 3, notification: 3 },
    sampleBooksVersion: 2,
  }
}

function getState() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) {
    const initial = createInitialState()
    saveState(initial)
    return initial
  }
  let state
  try {
    state = JSON.parse(saved)
  } catch (error) {
    throw new Error(`Could not read the saved browser demo data: ${error.message}`)
  }
  if (state.sampleBooksVersion !== 2) {
    state.users.forEach((user) => {
      if (user.username === 'demo_reader') {
        user.username = 'you'
      } else if (user.username.startsWith('demo_')) {
        user.username = user.username.slice(5)
      }
    })
    if (state.profile.username === 'demo_reader') {
      state.profile.username = 'you'
      localStorage.setItem('CHAPTER_CHAT_USERNAME', 'you')
    }
    state.books.forEach((book) => {
      if (book.title === 'Alice in Neverland: A Mixed Fairytale Retelling' && book.author === 'Jeni Conrad') {
        book.title = ALICE_BOOK_TITLE
      }
    })
    const lastBookId = state.books.reduce((lastId, book) => Math.max(lastId, book.id), 0)
    const firstId = Math.max(state.nextIds.book, lastBookId + 1)
    const existingTitles = new Set(state.books.map((book) => book.title.toLowerCase()))
    state.books.push(...additionalBooks(state.users, firstId).filter(
      (book) => !existingTitles.has(book.title.toLowerCase()),
    ))
    state.nextIds.book = Math.max(firstId, state.books.reduce((lastId, book) => Math.max(lastId, book.id + 1), 0))
    state.sampleBooksVersion = 2
    saveState(state)
  }
  return state
}

export function getDemoProfile() {
  return getState().profile
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

const userById = (state, id) => state.users.find((user) => user.id === id)
const makeResponse = (state, status = 200, data) => ({ state, status, data })
const nextId = (state, type) => state.nextIds[type]++
const objectData = (data) => {
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch { return {} }
  }
  return data || {}
}

function bookOut(state, book) {
  return { ...book, ownerUsername: userById(state, book.ownerId)?.username || state.profile.username }
}

function reviewOut(state, review) {
  const reviewer = userById(state, review.reviewerId)
  return { ...review, reviewerUsername: reviewer?.username || 'reader', reviewerAvatarUrl: reviewer?.avatarUrl || null }
}

function clubOut(state, club) {
  const membership = club.members.find((member) => member.userId === state.profile.id)
  return {
    id: club.id,
    name: club.name,
    description: club.description,
    privacy: club.privacy,
    memberCount: club.members.length,
    myRole: membership?.role || null,
    isMember: Boolean(membership),
    currentReadTitle: club.currentReadTitle,
    currentReadAuthor: club.currentReadAuthor,
    currentReadPages: club.currentReadPages,
    createdAt: club.createdAt || timestamp(),
    ...(club.privacy === 'private' && membership?.role === 'owner' ? { inviteCode: club.inviteCode } : {}),
  }
}

function eventOut(state, event) {
  const rsvpCounts = { yes: 0, no: 0, maybe: 0 }
  event.rsvps.forEach(({ response }) => { rsvpCounts[response] += 1 })
  return {
    id: event.id, clubId: event.clubId, title: event.title, description: event.description,
    location: event.location, meetLink: event.meetLink, startsAt: event.startsAt,
    rsvpCounts, myRsvp: event.rsvps.find((rsvp) => rsvp.userId === state.profile.id)?.response || null,
  }
}

function nominationOut(state, nomination) {
  return {
    id: nomination.id, clubId: nomination.clubId, title: nomination.title, author: nomination.author,
    votes: nomination.votesBy.length, myVote: nomination.votesBy.includes(state.profile.id),
    createdAt: nomination.createdAt || timestamp(),
  }
}

function boardOut(state, board) {
  const messages = state.messages.filter((message) => message.boardId === board.id)
  return {
    ...board,
    replyCount: messages.length,
    lastActivityAt: messages.at(-1)?.createdAt || board.createdAt || timestamp(),
  }
}

function messageOut(message) {
  return { ...message }
}

function journalOut(entry) {
  return { ...entry }
}

function notificationOut(notification) {
  return { ...notification }
}

function responseError(status, detail) {
  const error = new Error(detail)
  error.response = { status, data: { detail } }
  throw error
}

function getEntity(items, id, label) {
  const entity = items.find((item) => item.id === Number(id))
  if (!entity) responseError(404, `${label} not found`)
  return entity
}

async function formDataToObject(data) {
  if (!(data instanceof FormData)) return objectData(data)
  const output = {}
  for (const [key, value] of data.entries()) {
    if (value instanceof Blob) {
      if (key === 'book') {
        Object.assign(output, JSON.parse(await value.text()))
        continue
      }
      output[key === 'coverImage' ? 'cover_image' : key] = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(value)
      })
    } else {
      output[key] = value
    }
  }
  return output
}

function execute(state, method, rawUrl, data) {
  const [path, query = ''] = rawUrl.replace(/^\/api/, '').split('?')
  const parts = path.split('/').filter(Boolean)
  const body = data
  let result
  let status = 200

  if (parts[0] === 'auth') {
    if (parts[1] === 'me') result = { accessToken: 'browser-demo', tokenType: 'bearer', user: state.profile }
    else responseError(404, 'Browser demo does not use account sign-in.')
  } else if (parts[0] === 'books') {
    if (parts.length === 1 && method === 'get') result = state.books.map((book) => bookOut(state, book))
    else if (parts[1] === 'mine' && method === 'get') result = state.books.filter((book) => book.ownerId === state.profile.id).map((book) => bookOut(state, book))
    else if (parts.length === 1 && method === 'post') {
      const book = { id: nextId(state, 'book'), title: body.title, author: body.author, genre: body.genre || '', readingStatus: body.reading_status || body.readingStatus || 'To Read', rating: Number(body.rating) || 0, reviewNotes: body.review_notes || body.reviewNotes || '', coverImageUrl: body.cover_image || null, ownerId: state.profile.id, createdAt: timestamp() }
      state.books.unshift(book); result = bookOut(state, book); status = 201
    } else if (parts[1] && /^\d+$/.test(parts[1]) && parts.length === 2) {
      const book = getEntity(state.books, parts[1], 'Book')
      if (method === 'get') result = bookOut(state, book)
      else if (method === 'put') {
        if (book.ownerId !== state.profile.id) responseError(403, 'Only the owner can edit this book')
        Object.assign(book, { title: body.title, author: body.author, genre: body.genre || '', readingStatus: body.reading_status || body.readingStatus || 'To Read', rating: Number(body.rating) || 0, reviewNotes: body.review_notes || body.reviewNotes || '' })
        if (body.cover_image) book.coverImageUrl = body.cover_image
        else if (body.remove_cover === 'true' || body.removeCover === true) book.coverImageUrl = null
        result = bookOut(state, book)
      } else if (method === 'delete') {
        if (book.ownerId !== state.profile.id) responseError(403, 'Only the owner can delete this book')
        state.books = state.books.filter((item) => item.id !== book.id); status = 204
      }
    } else if (parts[1] && parts[2] === 'reviews') {
      const bookId = Number(parts[1])
      getEntity(state.books, bookId, 'Book')
      if (parts.length === 3 && method === 'get') result = state.reviews.filter((review) => review.bookId === bookId).map((review) => reviewOut(state, review))
      else if (parts.length === 3 && method === 'post') {
        const review = { id: nextId(state, 'review'), bookId, reviewerId: state.profile.id, rating: Number(body.rating) || 0, readingStatus: body.readingStatus || 'Reading', comment: body.comment || '', upvotes: 0, upvotedBy: [], createdAt: timestamp() }
        state.reviews.unshift(review); result = reviewOut(state, review); status = 201
      } else if (parts[4] === 'upvote' && method === 'post') {
        const review = getEntity(state.reviews, parts[3], 'Review')
        if (!review.upvotedBy.includes(state.profile.id)) { review.upvotedBy.push(state.profile.id); review.upvotes += 1 }
        result = reviewOut(state, review)
      }
    }
  } else if (parts[0] === 'profile') {
    if (parts.length === 1 && method === 'get') result = { ...state.profile }
    else if (parts.length === 1 && method === 'put') {
      const username = String(body.username || '').trim()
      if (!/^[A-Za-z0-9_]{3,32}$/.test(username)) responseError(422, 'Use 3–32 letters, numbers, or underscores.')
      state.profile.username = username
      state.users.find((user) => user.id === state.profile.id).username = username
      localStorage.setItem('CHAPTER_CHAT_USERNAME', username)
      result = { ...state.profile }
    } else if (parts[1] === 'avatar' && method === 'post') { state.profile.avatarUrl = body.avatar; result = { ...state.profile } }
    else if (parts[1] === 'avatar' && method === 'delete') { state.profile.avatarUrl = null; result = { ...state.profile } }
    else if (parts.length === 1 && method === 'delete') { result = { deleted: true }; status = 200 }
  } else if (parts[0] === 'journal') {
    if (parts.length === 1 && method === 'get') {
      const kind = new URLSearchParams(query).get('kind')
      result = state.journal.filter((entry) => !kind || entry.kind === kind).map(journalOut)
    } else if (parts.length === 1 && method === 'post') {
      const entry = { id: nextId(state, 'journal'), kind: body.kind || 'note', bookTitle: body.bookTitle || '', page: body.page ?? null, body: body.body, createdAt: timestamp() }
      state.journal.unshift(entry); result = journalOut(entry); status = 201
    } else if (parts[1] && method === 'delete') {
      const entry = getEntity(state.journal, parts[1], 'Journal entry')
      state.journal = state.journal.filter((item) => item.id !== entry.id); status = 204
    }
  } else if (parts[0] === 'notifications') {
    if (parts.length === 1 && method === 'get') result = state.notifications.map(notificationOut)
    else if (parts[1] === 'read-all' && method === 'post') {
      state.notifications.forEach((item) => { item.read = true }); result = { ok: true }
    }
  } else if (parts[0] === 'clubs') {
    if (parts.length === 1 && method === 'get') result = state.clubs.map((club) => clubOut(state, club))
    else if (parts.length === 1 && method === 'post') {
      const club = { id: nextId(state, 'club'), ...body, members: [{ userId: state.profile.id, role: 'owner' }], inviteCode: body.privacy === 'private' ? Math.random().toString(36).slice(2, 10) : null, createdAt: timestamp() }
      state.clubs.push(club); result = clubOut(state, club); status = 201
    } else if (parts[1] && /^\d+$/.test(parts[1])) {
      const club = getEntity(state.clubs, parts[1], 'Club')
      const action = parts[2]
      if (!action && method === 'get') result = clubOut(state, club)
      else if (!action && method === 'put') { Object.assign(club, body); result = clubOut(state, club) }
      else if (!action && method === 'delete') { state.clubs = state.clubs.filter((item) => item.id !== club.id); status = 204 }
      else if (action === 'join' && method === 'post') {
        const already = club.members.some((member) => member.userId === state.profile.id)
        if (club.privacy === 'public' || body.inviteCode === club.inviteCode) {
          if (!already) club.members.push({ userId: state.profile.id, role: 'member' })
          result = { status: 'joined', club: clubOut(state, club) }
        } else result = { status: 'pending', club: clubOut(state, club) }
      } else if (action === 'leave' && method === 'post') {
        club.members = club.members.filter((member) => member.userId !== state.profile.id); status = 204
      } else if (action === 'invite-code' && method === 'post') {
        if (club.privacy !== 'private') responseError(409, 'Invite codes only apply to private clubs')
        club.inviteCode = Math.random().toString(36).slice(2, 10); result = { inviteCode: club.inviteCode }
      } else if (action === 'requests' && method === 'get') result = []
      else if (action === 'requests' && method === 'post') result = { id: Number(parts[3]), status: body.approve ? 'approved' : 'rejected' }
      else if (action === 'members' && parts.length === 3 && method === 'get') {
        result = club.members.map((member) => ({ role: member.role, joinedAt: timestamp(), user: userById(state, member.userId) }))
      } else if (action === 'members' && parts[3] && parts[4] === 'role' && method === 'put') {
        const member = club.members.find((item) => item.userId === Number(parts[3]))
        if (member) member.role = body.role
        result = { userId: Number(parts[3]), role: body.role }
      } else if (action === 'members' && parts[3] && method === 'delete') {
        club.members = club.members.filter((member) => member.userId !== Number(parts[3])); status = 204
      } else if (action === 'progress' && method === 'get') {
        result = state.progress.filter((item) => item.clubId === club.id).map((item) => ({ page: item.page, chapter: item.chapter, updatedAt: item.updatedAt || timestamp(), user: userById(state, item.userId) }))
      } else if (action === 'progress' && method === 'put') {
        let progress = state.progress.find((item) => item.clubId === club.id && item.userId === state.profile.id)
        if (!progress) { progress = { clubId: club.id, userId: state.profile.id }; state.progress.push(progress) }
        Object.assign(progress, { page: Number(body.page), chapter: body.chapter, updatedAt: timestamp() })
        result = { page: progress.page, chapter: progress.chapter, updatedAt: progress.updatedAt }
      } else if (action === 'boards' && parts.length === 3 && method === 'get') result = state.boards.filter((board) => board.clubId === club.id).map((board) => boardOut(state, board))
      else if (action === 'boards' && parts.length === 3 && method === 'post') {
        const board = { id: nextId(state, 'board'), clubId: club.id, ...body, createdAt: timestamp() }
        state.boards.push(board); result = boardOut(state, board); status = 201
      } else if (action === 'boards' && parts[4] === 'messages' && method === 'get') {
        const boardId = Number(parts[3])
        result = state.messages.filter((message) => message.boardId === boardId).map(messageOut)
      } else if (action === 'boards' && parts[4] === 'messages' && method === 'post') {
        const boardId = Number(parts[3])
        const message = { id: nextId(state, 'message'), boardId, authorId: state.profile.id, authorUsername: state.profile.username, body: body.body, createdAt: timestamp() }
        state.messages.push(message); result = messageOut(message); status = 201
      } else if (action === 'events' && parts.length === 3 && method === 'get') result = state.events.filter((event) => event.clubId === club.id).map((event) => eventOut(state, event))
      else if (action === 'events' && parts.length === 3 && method === 'post') {
        const event = { id: nextId(state, 'event'), clubId: club.id, ...body, rsvps: [] }
        state.events.push(event); result = eventOut(state, event); status = 201
      } else if (action === 'events' && parts[4] === 'rsvp' && method === 'put') {
        const event = getEntity(state.events, parts[3], 'Event')
        let rsvp = event.rsvps.find((item) => item.userId === state.profile.id)
        if (!rsvp) { rsvp = { userId: state.profile.id }; event.rsvps.push(rsvp) }
        rsvp.response = body.response; result = eventOut(state, event)
      } else if (action === 'events' && parts[3] && method === 'delete') {
        const event = getEntity(state.events, parts[3], 'Event')
        state.events = state.events.filter((item) => item.id !== event.id); status = 204
      } else if (action === 'announcements' && method === 'post') {
        const members = club.members.filter((member) => member.userId !== state.profile.id)
        members.forEach(() => state.notifications.unshift({ id: nextId(state, 'notification'), clubId: club.id, kind: 'announcement', message: body.message, read: false, createdAt: timestamp() }))
        result = { notified: members.length }
      } else if (action === 'nominations' && parts.length === 3 && method === 'get') result = state.nominations.filter((item) => item.clubId === club.id).map((item) => nominationOut(state, item))
      else if (action === 'nominations' && parts.length === 3 && method === 'post') {
        const nomination = { id: nextId(state, 'nomination'), clubId: club.id, title: body.title, author: body.author, votesBy: [], createdAt: timestamp() }
        state.nominations.push(nomination); result = nominationOut(state, nomination); status = 201
      } else if (action === 'nominations' && parts[3] && (parts.length === 4 || parts[4] === 'vote')) {
        const nomination = getEntity(state.nominations, parts[3], 'Nomination')
        if (method === 'post' && parts[4] === 'vote') {
          if (!nomination.votesBy.includes(state.profile.id)) nomination.votesBy.push(state.profile.id)
          result = nominationOut(state, nomination)
        } else if (method === 'delete' && parts[4] === 'vote') {
          nomination.votesBy = nomination.votesBy.filter((id) => id !== state.profile.id)
          result = nominationOut(state, nomination)
        }
      }
    }
  }

  if (result === undefined && status !== 204) responseError(404, `No browser demo handler for ${method.toUpperCase()} ${path}`)
  return makeResponse(state, status, result)
}

export async function demoAdapter(config) {
  const state = getState()
  const method = (config.method || 'get').toLowerCase()
  const data = await formDataToObject(config.data)
  const { state: updatedState, status, data: responseData } = execute(state, method, config.url || '', data)
  saveState(updatedState)
  return {
    data: status === 204 ? undefined : responseData,
    status,
    statusText: status === 204 ? 'No Content' : 'OK',
    headers: {},
    config,
    request: {},
  }
}
