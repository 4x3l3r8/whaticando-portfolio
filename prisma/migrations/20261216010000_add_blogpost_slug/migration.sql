-- AlterTable
ALTER TABLE "BlogPost" ADD COLUMN IF NOT EXISTS "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "BlogPost_slug_key" ON "BlogPost"("slug");
