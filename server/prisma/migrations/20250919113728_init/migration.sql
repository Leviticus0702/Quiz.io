-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "Avatar" TEXT NOT NULL,
    "Username" TEXT NOT NULL,
    "Email" TEXT NOT NULL,
    "Password" TEXT NOT NULL,
    "HighScore" INTEGER NOT NULL,
    "DateJoined" TIMESTAMP(3) NOT NULL,
    "RememberMe" BOOLEAN NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Match" (
    "id" SERIAL NOT NULL,
    "Title" TEXT NOT NULL,
    "Scores" INTEGER[],
    "Category" TEXT NOT NULL,

    CONSTRAINT "Match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Question" (
    "id" SERIAL NOT NULL,
    "Category" TEXT NOT NULL,
    "Difficulty" INTEGER NOT NULL,
    "QuestionText" TEXT NOT NULL,
    "Answers" TEXT NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."_MatchToQuestion" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_MatchToQuestion_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_MatchToUser" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_MatchToUser_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_Username_key" ON "public"."User"("Username");

-- CreateIndex
CREATE UNIQUE INDEX "User_Email_key" ON "public"."User"("Email");

-- CreateIndex
CREATE UNIQUE INDEX "Match_Title_key" ON "public"."Match"("Title");

-- CreateIndex
CREATE INDEX "_MatchToQuestion_B_index" ON "public"."_MatchToQuestion"("B");

-- CreateIndex
CREATE INDEX "_MatchToUser_B_index" ON "public"."_MatchToUser"("B");

-- AddForeignKey
ALTER TABLE "public"."_MatchToQuestion" ADD CONSTRAINT "_MatchToQuestion_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_MatchToQuestion" ADD CONSTRAINT "_MatchToQuestion_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_MatchToUser" ADD CONSTRAINT "_MatchToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."Match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_MatchToUser" ADD CONSTRAINT "_MatchToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
