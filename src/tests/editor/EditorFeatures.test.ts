describe('Editor Feature Tests', () => {
  test('Chapter Detection', async () => {
    const chapters = await detectChapters(testDocument);
    expect(chapters).toMatchSnapshot();
    expect(chapters.length).toBeGreaterThan(0);
  });

  test('Character Highlighting', async () => {
    const highlights = await getCharacterHighlights(testDocument);
    expect(highlights).toContain({
      character: 'Harry Potter',
      occurrences: expect.any(Number),
    });
  });
});
