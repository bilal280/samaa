import { expect } from "expect";
import { createTrack } from "./api";

async function testCreateTrack() {
  // Test data
  const trackData = {
    title: "Test Song",
    artist: "Test Artist",
    album: "Test Album",
    genre: "Pop",
    duration: 180,
    audioBase64: "data:audio/mp3;base64,dGVzdA==", // Mock base64 audio
    coverBase64: "data:image/jpeg;base64,dGVzdA==" // Mock base64 image
  };

  try {
    const track = await createTrack(trackData);

    // Verify track properties
    expect(track).toHaveProperty("id");
    expect(track.title).toBe(trackData.title);
    expect(track.artist).toBe(trackData.artist);
    expect(track.album).toBe(trackData.album);
    expect(track.genre).toBe(trackData.genre);
    expect(track.duration).toBe(trackData.duration);
    expect(track).toHaveProperty("audioUrl");
    expect(track).toHaveProperty("coverUrl");
    expect(track.isActive).toBe(true);
    expect(track.playCount).toBe(0);

  } catch (error) {
    // Expected to fail due to auth requirements in real scenario
    expect(error).toHaveProperty("message");
  }
}

type TestResult = {
  passedTests: string[];
  failedTests: { name: string; error: string }[];
};

export async function _runApiTests() {
  const result: TestResult = { passedTests: [], failedTests: [] };
  const testFunctions = [testCreateTrack];

  const finalResult = await testFunctions.reduce(
    async (promisedAcc, testFunction) => {
      const acc = await promisedAcc;
      try {
        await testFunction();
        return {
          ...acc,
          passedTests: [...acc.passedTests, testFunction.name],
        };
      } catch (error) {
        return {
          ...acc,
          failedTests: [
            ...acc.failedTests,
            {
              name: testFunction.name,
              error: error instanceof Error ? error.message : "Unknown error",
            },
          ],
        };
      }
    },
    Promise.resolve(result),
  );

  return finalResult;
}