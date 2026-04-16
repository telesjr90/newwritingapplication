import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface Chapter {
  chapterNumber: number;
  title: string;
  content: string;
  wordCount: number;
  startOffset: number;
  endOffset: number;
}

interface Metadata {
  title: string;
  totalChapters: number;
  totalWordCount: number;
  chapterList: Array<{
    number: number;
    title: string;
    wordCount: number;
  }>;
}

const CHAPTER_REGEX = /CHAPTER\s+([A-Z]+|\d+)\s*(.*?)(?=CHAPTER|\n\s*$)/gs;
const TITLE = "Harry Potter and the Sorcerer's Stone";

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

function ensureDirectoryExists(dir: string) {
  mkdirSync(dir, { recursive: true });
}

function processText(inputPath: string, outputBasePath: string) {
  // Create necessary directories
  ensureDirectoryExists(join(outputBasePath, 'chapters'));
  ensureDirectoryExists(join(outputBasePath, 'segments'));

  // Read input file
  const text = readFileSync(inputPath, 'utf-8');

  // Extract chapters
  const chapters: Chapter[] = [];
  let match;
  let chapterNumber = 0;

  while ((match = CHAPTER_REGEX.exec(text)) !== null) {
    chapterNumber++;
    const title = match[2].trim();
    const content = match[0]
      .replace(/CHAPTER\s+([A-Z]+|\d+)\s*(.*?)\n/s, '')
      .trim();
    const startOffset = match.index;
    const endOffset = startOffset + match[0].length;

    const chapter: Chapter = {
      chapterNumber,
      title,
      content,
      wordCount: countWords(content),
      startOffset,
      endOffset,
    };

    chapters.push(chapter);

    // Save individual chapter
    const chapterPath = join(
      outputBasePath,
      'chapters',
      `chapter-${String(chapterNumber).padStart(2, '0')}.json`
    );
    writeFileSync(chapterPath, JSON.stringify(chapter, null, 2));
  }

  // Create metadata
  const metadata: Metadata = {
    title: TITLE,
    totalChapters: chapters.length,
    totalWordCount: chapters.reduce((sum, ch) => sum + ch.wordCount, 0),
    chapterList: chapters.map(ch => ({
      number: ch.chapterNumber,
      title: ch.title,
      wordCount: ch.wordCount,
    })),
  };

  // Save metadata
  const metadataPath = join(outputBasePath, 'metadata.json');
  writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));

  // Create segments (each chapter as a segment for now)
  chapters.forEach((chapter, index) => {
    const segmentPath = join(
      outputBasePath,
      'segments',
      `segment-${String(index + 1).padStart(2, '0')}.json`
    );
    writeFileSync(
      segmentPath,
      JSON.stringify(
        {
          segmentId: index + 1,
          chapterNumber: chapter.chapterNumber,
          title: chapter.title,
          content: chapter.content,
          wordCount: chapter.wordCount,
        },
        null,
        2
      )
    );
  });
}

// Process for both public and test directories
const inputPath = join(__dirname, '..', 'harrypoti.txt');
const publicOutputPath = join(
  __dirname,
  '..',
  'public',
  'data',
  'story-samples',
  'harry-potter-1'
);
const testOutputPath = join(
  __dirname,
  '..',
  '__tests__',
  'fixtures',
  'story-samples',
  'harry-potter-1'
);

processText(inputPath, publicOutputPath);
processText(inputPath, testOutputPath);
