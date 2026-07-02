-- Phase 1 offline quiz library architecture.

-- Category taxonomy metadata
ALTER TABLE "Category"
ADD COLUMN "icon" TEXT,
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Topic taxonomy metadata
ALTER TABLE "Topic"
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "estimatedMinutes" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Import audit trail
CREATE TABLE "ImportBatch" (
    "id" TEXT NOT NULL,
    "topicId" TEXT NOT NULL,
    "fileName" TEXT,
    "format" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'COMPLETED',
    "totalRows" INTEGER NOT NULL DEFAULT 0,
    "importedRows" INTEGER NOT NULL DEFAULT 0,
    "duplicateRows" INTEGER NOT NULL DEFAULT 0,
    "invalidRows" INTEGER NOT NULL DEFAULT 0,
    "validation" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ImportBatch_pkey" PRIMARY KEY ("id")
);

-- Question metadata and duplicate fingerprinting
ALTER TABLE "Question"
ADD COLUMN "contentHash" TEXT,
ADD COLUMN "source" TEXT NOT NULL DEFAULT 'OFFLINE',
ADD COLUMN "importBatchId" TEXT,
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "Question"
SET "contentHash" = md5(lower(regexp_replace(trim("content"), '\s+', ' ', 'g')))
WHERE "contentHash" IS NULL;

ALTER TABLE "Question" ALTER COLUMN "contentHash" SET NOT NULL;

-- Option metadata
ALTER TABLE "Option"
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Offline attempt metadata
ALTER TABLE "QuizSession"
ADD COLUMN "mode" TEXT NOT NULL DEFAULT 'INSTANT',
ADD COLUMN "totalQuestions" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "correctAnswers" INTEGER NOT NULL DEFAULT 0;

-- Indexes and constraints
CREATE INDEX "Category_isActive_sortOrder_idx" ON "Category"("isActive", "sortOrder");
CREATE INDEX "Topic_isActive_sortOrder_idx" ON "Topic"("isActive", "sortOrder");
CREATE UNIQUE INDEX "Topic_categoryId_name_key" ON "Topic"("categoryId", "name");
CREATE INDEX "Question_status_difficulty_idx" ON "Question"("status", "difficulty");
CREATE INDEX "Question_contentHash_idx" ON "Question"("contentHash");
CREATE INDEX "Question_importBatchId_idx" ON "Question"("importBatchId");
CREATE UNIQUE INDEX "Question_topicId_contentHash_key" ON "Question"("topicId", "contentHash");
CREATE INDEX "QuizSession_userId_topicId_status_idx" ON "QuizSession"("userId", "topicId", "status");
CREATE INDEX "ImportBatch_topicId_idx" ON "ImportBatch"("topicId");
CREATE INDEX "ImportBatch_createdAt_idx" ON "ImportBatch"("createdAt");

-- Foreign keys
ALTER TABLE "ImportBatch" ADD CONSTRAINT "ImportBatch_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Question" ADD CONSTRAINT "Question_importBatchId_fkey" FOREIGN KEY ("importBatchId") REFERENCES "ImportBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;
