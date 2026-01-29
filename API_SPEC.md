

## Frontend API Requirements (30/09/25)

NOTE: You do not have to use these fieldnames or route names exactly

> ## FORMAT
> If You guys create new api routes please use the following format here to document them.
> [] -> For method
> {} -> For url variables
> 
> [GET] /api/order/{id}
> onSuccess -> data: {
>   orderNum: number,
>   item: string
>   ... 
> }    

Authentication:
/login -> {
  username: string,
  password: string
}
/signup -> {
  username: string,
  password: string,
  email: string
}
/logout -> {}
/getUser -> {?}
/isLoggedIn -> "This can be any way you think it can also be worked if getUser returns an error assume user isnt logged it"

Profile:
/getProfile -> {
  username: string
  avatarUrl: string
  email: string
  gamesPlayed: number
  gamesWon: number
  totalScore: number
  averageScore: number
  highestScore: number
  memberSince: date
}
/updateProfile -> {
  username?: string
  email?: string
  password?: string // Note this could change if we do 2FA
}
/getMyMatches -> [{
  matchId: string
  date: date
  myRank: number
  myScore: number
  winner: string
  winnerScore: number
}]

Dashboard/Home:
/getProfile -> {
  username: string
  email: string
  avatarUrl: string
  highestScore: number
  gamesPlayed: number
  gamesWon: number
  memberSince: date
}
/getFriends -> [{
  username: string
  status: "online" | "offline" | "in-game"
}]
/getLeaderboard -> [{ // Filters: ["none": default/all, "today", "last week", "last month"/"last 30 days"]
  username: string
  averageDifficulty: float
  highrestScore: number
  gamesPlayed: number
}]

// NOTE: The following are all game related routes. Some should be handled through websockets and thus not REST API
Game:
/startGame -> {
  gameId: string
  players: [string] // usernames
  name: string
  category: string // optional
  private: boolean // optional
}
/joinGame -> {
  gameId: string
}
/leaveGame -> {
  gameId: string
}
ws://game/{gameId} -> WebSocket connection for real-time game updates
// Messages sent/received over WebSocket:
// { type: "playerJoined", username: string }
// { type: "playerLeft", username: string }
// { type: "gameStarted" }
// { type: "newQuestion", question: string, options: [string], questionId: string, timeLimit: number } // timeLimit in seconds
// { type: "timer", time: number } // time in seconds
// { type: "answerSubmitted", username: string, questionId: string, answer: string }
// { type: "sectionEnded", results: [{ username: string, score: number }] }
// { type: "gameEnded", results: [{ username: string, score: number }] }

Simple game loop example (not actual API, just for understanding):
1. Setup and create game
2. Wait for players to join
3. Start game
4. Receive Questions and broadcast to players
   1. Receives timer updates incrementally to check with frontend
5. Players submit answers
6. Goto step 4 if newQuestion else goto step 7
7. Section ended: Show leaderboard
8. Goto step 4 if newQuestion else goto step 9
9.  Game ended: Show final leaderboard